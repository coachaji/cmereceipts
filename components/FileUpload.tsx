
import React, { useState, useCallback } from 'react';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  isLoading: boolean;
}

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 mb-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, isLoading }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

    const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };
    
    const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
            if (files.length > 0) {
              setSelectedFiles(files);
              onFilesSelected(files);
            }
        }
    }, [onFilesSelected]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files).filter(file => file.type.startsWith('image/'));
             if (files.length > 0) {
              setSelectedFiles(files);
              onFilesSelected(files);
            }
        }
    };

    const clearSelection = () => {
      setSelectedFiles([]);
      onFilesSelected([]);
    }

    return (
        <div className="w-full">
            <label
                htmlFor="file-upload"
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center w-full h-48 p-4 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-200 
                ${isDragging ? 'border-indigo-500 bg-indigo-50 dark:bg-slate-700' : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
                <UploadIcon />
                <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">PNG, JPG, or WEBP</p>
                <input id="file-upload" name="file-upload" type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} disabled={isLoading} />
            </label>

            {selectedFiles.length > 0 && (
                <div className="mt-4">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Selected files:</h4>
                    <ul className="mt-2 text-sm text-slate-600 dark:text-slate-400 list-disc list-inside">
                        {selectedFiles.map((file, index) => (
                            <li key={index}>{file.name}</li>
                        ))}
                    </ul>
                    <button 
                        onClick={clearSelection}
                        disabled={isLoading}
                        className="mt-2 text-xs text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50"
                    >
                        Clear selection
                    </button>
                </div>
            )}
        </div>
    );
};
