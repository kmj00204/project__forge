import React, { useState } from 'react';
import './App.css';
import ImageUploader from './components/ImageUploader';
import ResultDisplay from './components/ResultDisplay';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

interface UploadedImages {
  person: File | null;
  outer: File | null;
  top: File | null;
  bottom: File | null;
  shoes: File | null;
}

function App() {
  const [images, setImages] = useState<UploadedImages>({
    person: null,
    outer: null,
    top: null,
    bottom: null,
    shoes: null,
  });

  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingTime, setProcessingTime] = useState<any>(null);

  const handleImageUpload = (type: keyof UploadedImages, file: File) => {
    setImages((prev) => ({
      ...prev,
      [type]: file,
    }));
  };

  const handleSubmit = async () => {
    // 모든 이미지가 업로드되었는지 확인
    const allImagesUploaded = Object.values(images).every((img) => img !== null);
    
    if (!allImagesUploaded) {
      setError('모든 이미지를 업로드해주세요');
      return;
    }

    setLoading(true);
    setError(null);
    setResultImage(null);

    try {
      const formData = new FormData();

      // 각 이미지를 FormData에 추가 (백엔드가 기대하는 필드 이름 형식으로)
      Object.entries(images).forEach(([key, file]) => {
        if (file) {
          formData.append(key, file);
        }
      });

      const response = await axios.post(
        `${API_URL}/api/fitting/virtual-try-on`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 120000, // 2분 타임아웃
        }
      );

      if (response.data.success) {
        setResultImage(response.data.imageUrl);
        setProcessingTime(response.data.processingTime);
      } else {
        setError(response.data.message || '처리 중 오류가 발생했습니다');
      }
    } catch (err: any) {
      console.error('Error:', err);
      console.error('Error details:', err.response?.data);

      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        '서버와 통신 중 오류가 발생했습니다';

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImages({
      person: null,
      outer: null,
      top: null,
      bottom: null,
      shoes: null,
    });
    setResultImage(null);
    setProcessingTime(null);
    setError(null);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>가상 피팅 서비스</h1>
        <p>사진을 업로드하여 의류를 가상으로 착용해보세요</p>
      </header>

      <main className="App-main">
        <div className="upload-section">
          <h2>이미지 업로드</h2>
          <div className="upload-grid">
            <ImageUploader
              label="사람 사진"
              type="person"
              onUpload={handleImageUpload}
              currentFile={images.person}
            />
            <ImageUploader
              label="아우터"
              type="outer"
              onUpload={handleImageUpload}
              currentFile={images.outer}
            />
            <ImageUploader
              label="상의"
              type="top"
              onUpload={handleImageUpload}
              currentFile={images.top}
            />
            <ImageUploader
              label="하의"
              type="bottom"
              onUpload={handleImageUpload}
              currentFile={images.bottom}
            />
            <ImageUploader
              label="신발"
              type="shoes"
              onUpload={handleImageUpload}
              currentFile={images.shoes}
            />
          </div>

          <div className="button-group">
            <button
              className="submit-button"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? '처리 중...' : '가상 피팅 시작'}
            </button>
            <button className="reset-button" onClick={handleReset}>
              초기화
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}
        </div>

        {(loading || resultImage) && (
          <ResultDisplay loading={loading} resultImage={resultImage} processingTime={processingTime} />
        )}
      </main>
    </div>
  );
}

export default App;
