import React, { useCallback } from 'react';
import { FileData } from '../types';

interface FileUploadProps {
  onFileSelect: (fileData: FileData) => void;
  selectedFile: FileData | null;
  label?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, selectedFile, label = "上传图片" }) => {
  
  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        onFileSelect({
          file,
          previewUrl: URL.createObjectURL(file),
          base64,
          mimeType: file.type,
        });
      };
      reader.readAsDataURL(file);
    }
  }, [onFileSelect]);

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
      <div className="relative group w-full h-64 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col justify-center items-center bg-white hover:bg-slate-50 transition-colors cursor-pointer overflow-hidden">
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        {selectedFile ? (
          <img 
            src={selectedFile.previewUrl} 
            alt="Preview" 
            className="w-full h-full object-contain p-2"
          />
        ) : (
          <div className="text-center p-6">
            <div className="mx-auto h-12 w-12 text-slate-400 mb-3">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-sm text-slate-500 font-medium">点击上传或拖拽文件到此处</p>
            <p className="text-xs text-slate-400 mt-1">支持 PNG, JPG, WEBP，最大 10MB</p>
          </div>
        )}
        
        {selectedFile && (
          <div className="absolute bottom-2 right-2 z-20">
            <button 
              onClick={(e) => {
                e.preventDefault();
                // We rely on parent to clear, or just clicking upload again replaces it
              }}
              className="bg-white/80 hover:bg-white text-slate-700 p-2 rounded-full shadow-sm backdrop-blur-sm text-xs font-semibold"
            >
              更换
            </button>
          </div>
        )}
      </div>
    </div>
  );
};