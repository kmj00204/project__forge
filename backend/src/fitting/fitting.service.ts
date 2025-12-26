import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class FittingService {
  private readonly ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({
      apiKey: process.env.GOOGLE_API_KEY,
    });
  }

  async processVirtualFitting(images: {
    person: Express.Multer.File;
    outer: Express.Multer.File;
    top: Express.Multer.File;
    bottom: Express.Multer.File;
    shoes: Express.Multer.File;
  }) {
    const startTime = Date.now();

    try {
      console.log('Starting virtual fitting with Gemini...');

      // 모든 이미지를 base64로 변환
      const personBase64 = images.person.buffer.toString('base64');
      const outerBase64 = images.outer.buffer.toString('base64');
      const topBase64 = images.top.buffer.toString('base64');
      const bottomBase64 = images.bottom.buffer.toString('base64');
      const shoesBase64 = images.shoes.buffer.toString('base64');

      // 개선된 프롬프트로 한 번에 모든 의류를 입히기
      const prompt = `
첫 번째 사진은 사람이고, 두 번째 사진은 아우터고, 세 번째 사진은 상의고, 네 번째 사진은 하의고, 다섯 번째 사진은 신발이야. 사람이 나머지 네 의류를 입고 있는 사진을 만들어 줘. 단, 첫 번째 사진의 의류를 제외한 "모든 것"(배경,인물,자세 등등...)은 그대로 유지한 채 의류만 바뀌어야 돼.`;

      const apiCallStartTime = Date.now();
      const response = await (this.ai.models as any).generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: personBase64,
                },
              },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: outerBase64,
                },
              },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: topBase64,
                },
              },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: bottomBase64,
                },
              },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: shoesBase64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 1,  // 낮은 값으로 일관성 있는 결과 생성
          // topP: 0.9,         // 다양성 제한
          // topK: 20,          // 더 결정적인 선택
        },
      });
      const apiCallTime = (Date.now() - apiCallStartTime) / 1000;
      const totalTime = (Date.now() - startTime) / 1000;

      console.log(`API call time: ${apiCallTime.toFixed(2)}s`);
      console.log(`Total processing time: ${totalTime.toFixed(2)}s`);

      // 응답 구조 확인
      console.log('Response:', JSON.stringify(response, null, 2));

      // 생성된 이미지 추출
      if (!response.candidates || response.candidates.length === 0) {
        console.error('No candidates in response');
        throw new Error('Gemini did not generate any candidates. Response: ' + JSON.stringify(response));
      }

      const candidate = response.candidates[0];
      if (!candidate.content || !candidate.content.parts) {
        console.error('No content parts in candidate');
        throw new Error('Invalid response structure from Gemini');
      }

      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          const imageData = part.inlineData.data;
          const dataUrl = `data:image/png;base64,${imageData}`;
          console.log('Image generated successfully');

          return {
            success: true,
            imageUrl: dataUrl,
            message: '가상 피팅이 완료되었습니다',
            processingTime: {
              total: totalTime,
              apiCall: apiCallTime,
            },
          };
        }
      }

      throw new Error('No image data in Gemini response. Response: ' + JSON.stringify(response));
    } catch (error) {
      console.error('Virtual fitting error:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw new HttpException(
        {
          success: false,
          message: '가상 피팅 처리 중 오류가 발생했습니다',
          error: error.message,
          details: error.response?.data || error.toString(),
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async checkJobStatus(_jobId: string) {
    // Gemini API는 동기적으로 작동하므로 job status 체크가 불필요
    throw new HttpException(
      {
        success: false,
        message: 'Job status checking is not supported with Gemini API',
      },
      HttpStatus.NOT_IMPLEMENTED
    );
  }
}
