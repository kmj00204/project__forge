import React from 'react';
import './ResultDisplay.css';

interface ResultDisplayProps {
  loading: boolean;
  resultImage: string | null;
  processingTime?: {
    total?: number;
    apiCall?: number;
    step1?: number;
    step2?: number;
    step3?: number;
    step4?: number;
  } | null;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ loading, resultImage, processingTime }) => {
  return (
    <div className="result-section">
      <h2>결과</h2>
      <div className="result-container">
        {loading ? (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>가상 피팅 처리 중입니다...</p>
            <p className="loading-subtext">최대 2분 정도 소요될 수 있습니다</p>
          </div>
        ) : resultImage ? (
          <div className="result-image-container">
            <img src={resultImage} alt="Virtual fitting result" className="result-image" />
            {processingTime && (
              <div className="processing-time">
                <p>⏱️ 처리 시간: {processingTime.total?.toFixed(2)}초</p>
                {processingTime.apiCall && (
                  <p className="time-detail">API 호출: {processingTime.apiCall?.toFixed(2)}초</p>
                )}
              </div>
            )}
            <div className="result-actions">
              <a
                href={resultImage}
                download="virtual-fitting-result.jpg"
                className="download-button"
              >
                이미지 다운로드
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default ResultDisplay;
