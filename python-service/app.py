from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import cv2
import numpy as np
import io
import base64

app = Flask(__name__)
CORS(app)


def preprocess_image(image_bytes, target_size=(512, 512)):
    """이미지 전처리: 리사이징, 정규화"""
    # PIL Image로 변환
    image = Image.open(io.BytesIO(image_bytes))
    
    # RGBA를 RGB로 변환
    if image.mode == 'RGBA':
        image = image.convert('RGB')
    
    # 비율 유지하며 리사이징
    image.thumbnail(target_size, Image.Resampling.LANCZOS)
    
    # 새 이미지 생성 (패딩 추가)
    new_image = Image.new('RGB', target_size, (255, 255, 255))
    paste_x = (target_size[0] - image.width) // 2
    paste_y = (target_size[1] - image.height) // 2
    new_image.paste(image, (paste_x, paste_y))
    
    return new_image


def remove_background(image_bytes):
    """간단한 배경 제거 (실제로는 더 정교한 모델 필요)"""
    # OpenCV로 변환
    nparr = np.frombuffer(image_bytes, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    # GrabCut 알고리즘으로 배경 제거
    mask = np.zeros(image.shape[:2], np.uint8)
    bgd_model = np.zeros((1, 65), np.float64)
    fgd_model = np.zeros((1, 65), np.float64)
    
    rect = (10, 10, image.shape[1] - 10, image.shape[0] - 10)
    cv2.grabCut(image, mask, rect, bgd_model, fgd_model, 5, cv2.GC_INIT_WITH_RECT)
    
    mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
    result = image * mask2[:, :, np.newaxis]
    
    # PIL Image로 변환
    result_image = Image.fromarray(cv2.cvtColor(result, cv2.COLOR_BGR2RGB))
    
    return result_image


def enhance_image(image_bytes):
    """이미지 품질 향상"""
    image = Image.open(io.BytesIO(image_bytes))
    
    # 밝기 및 대비 조정
    from PIL import ImageEnhance
    
    enhancer = ImageEnhance.Contrast(image)
    image = enhancer.enhance(1.2)
    
    enhancer = ImageEnhance.Sharpness(image)
    image = enhancer.enhance(1.1)
    
    return image


@app.route('/preprocess', methods=['POST'])
def preprocess():
    """이미지 전처리 엔드포인트"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        image_bytes = file.read()
        
        # 전처리 수행
        processed_image = preprocess_image(image_bytes)
        
        # Base64로 인코딩
        buffer = io.BytesIO()
        processed_image.save(buffer, format='JPEG')
        img_str = base64.b64encode(buffer.getvalue()).decode()
        
        return jsonify({
            'success': True,
            'image': img_str,
            'format': 'base64'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/remove-background', methods=['POST'])
def remove_bg():
    """배경 제거 엔드포인트"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        image_bytes = file.read()
        
        # 배경 제거
        result_image = remove_background(image_bytes)
        
        # Base64로 인코딩
        buffer = io.BytesIO()
        result_image.save(buffer, format='PNG')
        img_str = base64.b64encode(buffer.getvalue()).decode()
        
        return jsonify({
            'success': True,
            'image': img_str,
            'format': 'base64'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/enhance', methods=['POST'])
def enhance():
    """이미지 품질 향상 엔드포인트"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        image_bytes = file.read()
        
        # 이미지 향상
        enhanced_image = enhance_image(image_bytes)
        
        # Base64로 인코딩
        buffer = io.BytesIO()
        enhanced_image.save(buffer, format='JPEG')
        img_str = base64.b64encode(buffer.getvalue()).decode()
        
        return jsonify({
            'success': True,
            'image': img_str,
            'format': 'base64'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/health', methods=['GET'])
def health():
    """헬스 체크"""
    return jsonify({'status': 'healthy'})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
