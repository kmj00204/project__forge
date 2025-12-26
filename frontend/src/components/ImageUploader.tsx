import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import './ImageUploader.css';

interface ImageUploaderProps {
  label: string;
  type: string;
  onUpload: (type: string, file: File) => void;
  currentFile: File | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  label,
  type,
  onUpload,
  currentFile,
}) => {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        onUpload(type, file);

        // 미리보기 생성
        const reader = new FileReader();
        reader.onload = () => {
          setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    },
    [type, onUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
    },
    maxFiles: 1,
  });

  return (
    <div className="image-uploader">
      <label className="uploader-label">{label}</label>
      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'active' : ''} ${
          currentFile ? 'has-file' : ''
        }`}
      >
        <input {...getInputProps()} />
        {preview ? (
          <div className="preview-container">
            <img src={preview} alt={label} className="preview-image" />
            <div className="preview-overlay">
              <span>클릭하여 변경</span>
            </div>
          </div>
        ) : isDragActive ? (
          <p>이미지를 여기에 놓으세요</p>
        ) : (
          <div className="upload-placeholder">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p>클릭하거나 드래그하여 업로드</p>
          </div>
        )}
      </div>
      {currentFile && (
        <p className="file-name">{currentFile.name}</p>
      )}
    </div>
  );
};

export default ImageUploader;
