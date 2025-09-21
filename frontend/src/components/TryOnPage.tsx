import React, { useState, useCallback } from 'react';
import { Gender, Status } from '../types';
import { fileToBase64 } from '../lib/utils';
import { UploadIcon, LoadingSpinner, DownloadIcon } from './icons';

const apiKey = import.meta.env.VITE_GOOGLE_AI_API_KEY || "";


const TryOnPage = () => {
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [uploadedImageType, setUploadedImageType] = useState<string | null>(null);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [productDescription, setProductDescription] = useState<string>('');
    const [selectedGender, setSelectedGender] = useState<Gender>('female');
    const [status, setStatus] = useState<Status>('idle');
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        setStatus('uploading');
        setError(null);
        setGeneratedImages([]);
        setProductDescription('');
        const file = event.target.files?.[0];
        if (!file) { setStatus('idle'); return; }
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setError('Please upload a valid image file (JPEG, PNG, WebP).'); setStatus('error'); return; }
        try {
            const base64String = await fileToBase64(file);
            setUploadedImage(base64String); setUploadedImageType(file.type); setStatus('idle');
        } catch (err) { console.error('File to Base64 conversion failed:', err); setError('Could not process the uploaded file.'); setStatus('error'); }
    }, []);
    
    const handleDownload = (imageSrc: string, index: number) => {
        const link = document.createElement('a');
        link.href = imageSrc;
        link.download = `meesho-try-on-${selectedGender}-${index + 1}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleGenerateImage = async () => {
        if (!apiKey) {
            setError("Google AI API key is not configured. Please add it to your environment variables.");
            setStatus('error');
            return;
        }

        if (!uploadedImage || !uploadedImageType) { setError('Please upload an image of a garment first.'); setStatus('error'); return; }
        setStatus('generating'); setError(null); setGeneratedImages([]); setProductDescription('');
        const base64Data = uploadedImage.split(',')[1];
        if (!base64Data) { setError('Invalid image data.'); setStatus('error'); return; }

        const poses = ['a dynamic, confident standing pose', 'a natural walking pose', 'a relaxed sitting pose'];
        const generateSingleImage = async (pose: string, isFirstCall: boolean): Promise<{ imageUrl: string; description: string | null }> => {
            const modelDescription = selectedGender === 'kid' ? 'child model' : `${selectedGender} model`;
            const descriptionInstruction = isFirstCall ? 'In the text response, provide a single, catchy, one-line marketing description for this clothing item. Then generate the image.' : '';
            const systemPrompt = `You are a creative director for a fashion photoshoot. Your task is to generate a new, photorealistic image based on a user-provided clothing item. ${descriptionInstruction}\n- A ${modelDescription} must be realistically wearing the provided clothing item.\n- The model should be in ${pose}.\n- The background should be a clean, minimalist studio setting (e.g., light gray, off-white).\n- The lighting should be professional and highlight the texture and fit of the garment.\n- The final image must be high-quality, believable, and visually appealing.\n- Do not include any text, logos, or watermarks. The focus is solely on the model and the clothing.`;
            const payload = { contents: [{ parts: [{ text: systemPrompt }, { inlineData: { mimeType: uploadedImageType, data: base64Data } }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }, };
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${apiKey}`;

            for (let attempt = 0; attempt < 3; attempt++) {
                try {
                    const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                    if (!response.ok) { throw new Error(`API Error: ${response.status} ${await response.text()}`); }
                    const result = await response.json();
                    const textResult = result?.candidates?.[0]?.content?.parts?.find((p: any) => p.text)?.text;
                    const base64Result = result?.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
                    if (!base64Result) { throw new Error('No image data found in the API response.'); }
                    return { imageUrl: `data:image/png;base64,${base64Result}`, description: textResult || null };
                } catch (err) {
                    console.error(`Attempt ${attempt + 1} failed:`, err);
                    if (attempt >= 2) throw err;
                    await new Promise(res => setTimeout(res, 1000 * Math.pow(2, attempt)));
                }
            }
            throw new Error('Image generation failed for pose: ' + pose);
        };
        const results = await Promise.allSettled(poses.map((pose, index) => generateSingleImage(pose, index === 0)));
        const successfulResults = results.filter(r => r.status === 'fulfilled').map(r => (r as PromiseFulfilledResult<{ imageUrl: string; description: string | null; }>).value);
        if (successfulResults.length > 0) {
            const firstDescription = successfulResults.find(r => r.description)?.description;
            if (firstDescription) setProductDescription(firstDescription.trim());
            setGeneratedImages(successfulResults.map(r => r.imageUrl)); setStatus('success');
        } else { setError('Could not generate any images. Please try again later.'); setStatus('error'); }
    };

    return (
        <main className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-6 sm:p-8 rounded-2xl shadow-lg">
            <div className="flex flex-col space-y-6">
                <div>
                    <h2 className="text-xl font-semibold mb-2 text-gray-700">1. Upload Your Garment</h2>
                    <label htmlFor="file-upload" className="cursor-pointer block w-full p-6 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-pink-400 hover:bg-pink-50 transition-colors">
                        {uploadedImage ? <img src={uploadedImage} alt="Uploaded garment" className="max-h-60 w-auto mx-auto rounded-md object-contain" /> : <div className="flex flex-col items-center"><UploadIcon /><span className="mt-2 text-sm font-medium text-gray-600">Click to browse or drag & drop</span><span className="text-xs text-gray-500">PNG, JPG, or WEBP</span></div>}
                    </label>
                    <input id="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" />
                </div>
                <div>
                    <h2 className="text-xl font-semibold mb-3 text-gray-700">2. Choose a Model</h2>
                    <div className="flex justify-around bg-gray-100 p-1 rounded-full">
                        {(['female', 'male', 'person', 'kid'] as Gender[]).map(gender => <button key={gender} onClick={() => setSelectedGender(gender)} className={`w-full py-2 px-4 rounded-full text-sm font-semibold capitalize transition-all duration-300 ${selectedGender === gender ? 'bg-pink-600 text-white shadow' : 'text-gray-600 hover:bg-pink-100'}`}>{gender}</button>)}
                    </div>
                </div>
                <div>
                    <button onClick={handleGenerateImage} disabled={status === 'generating' || !uploadedImage} className="w-full bg-pink-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-pink-700 transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center shadow-md disabled:shadow-none">{status === 'generating' && <LoadingSpinner />}{status === 'generating' ? 'Generating...' : '✨ Generate Images'}</button>
                    {error && <p className="text-red-500 text-sm mt-3 text-center">{error}</p>}
                </div>
            </div>
            <div className="flex flex-col bg-gray-100 p-4 rounded-lg min-h-[400px] md:min-h-full">
                <h2 className="text-xl font-semibold mb-4 text-gray-700 self-start flex-shrink-0">3. See the Results</h2>
                {productDescription && <div className="mb-4 p-3 bg-pink-100 border-l-4 border-pink-500 rounded-r-lg"><p className="text-sm font-semibold text-pink-800">Product Description</p><p className="text-gray-700 italic">"{productDescription}"</p></div>}
                <div className="w-full flex-grow flex items-center justify-center overflow-y-auto custom-scrollbar">
                    {status === 'generating' && <div className="text-center text-gray-500"><div className="w-16 h-16 border-4 border-dashed border-pink-300 rounded-full animate-spin mx-auto mb-4"></div><p className="font-medium">AI is working its magic...</p><p className="text-sm">Generating multiple poses.</p></div>}
                    {status === 'success' && generatedImages.length > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full p-2">{generatedImages.map((imageSrc, index) => <div key={index} className="relative group"><img src={imageSrc} alt={`AI generated model ${index + 1}`} className="w-full object-contain rounded-md shadow-lg" /><button onClick={() => handleDownload(imageSrc, index)} className="absolute top-2 right-2 bg-black bg-opacity-60 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100" title="Download Image"><DownloadIcon /></button></div>)}</div>}
                    {status !== 'generating' && generatedImages.length === 0 && <div className="text-center text-gray-400 p-8"><p className="font-medium">Your generated images will appear here.</p></div>}
                </div>
            </div>
        </main>
    )
};

export default TryOnPage;