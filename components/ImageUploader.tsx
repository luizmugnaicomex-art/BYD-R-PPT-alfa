import React, { useRef } from 'react';
import { CameraIcon } from './Icons';

interface ImageUploaderProps {
    onImageUpload: (dataUrl: string) => void;
    buttonText: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, buttonText }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === 'string') {
                    onImageUpload(reader.result);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
            />
            <button
                onClick={handleClick}
                className="flex items-center gap-2 px-3 py-1.5 bg-black/60 text-white text-xs font-semibold rounded-md shadow-lg hover:bg-black/80 transform transition-all duration-300"
            >
                <CameraIcon className="w-4 h-4" />
                {buttonText}
            </button>
        </div>
    );
};

export default ImageUploader;