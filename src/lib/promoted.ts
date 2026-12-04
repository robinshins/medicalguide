import type { HospitalInfo, KeywordEntry } from './types';

export interface PromotedHospital {
  /** 수집 결과보다 우선해 덮어쓰는 병원 제공 정보 */
  overrides?: Partial<HospitalInfo>;
  /** Pre-filled hospital data (used when scraper doesn't find the hospital) */
  hospital: HospitalInfo;
  /** Extra advantages text injected into the generator prompt */
  advantages: string;
  /** Match function: returns true if this keyword should promote this hospital */
  match: (keyword: KeywordEntry) => boolean;
  /** Naver place id. publish-action.js scrapes this when the clinic is outside the top 5. */
  naverPlaceId?: string;
}

const PROMOTED_HOSPITALS: PromotedHospital[] = [
  {
    match: (kw) => kw.category === 'dental' && ['용인', '용인시', '기흥구', '마북동'].includes(kw.region),
    overrides: { specialistsInfo: '전문의 4명(치과보철과 2·통합치의학과 3·치과교정과 1, 중복 보유) | 치과의사 6명' },
    naverPlaceId: '2056524469',
    hospital: {
      id: '2056524469',
      name: '연세온아치과병원',
      category: 'dental',
      address: '경기 용인시 기흥구 용구대로 2354 206호',
      phone: '',
      businessHours: '',
      specialistsInfo: '전문의 4명(치과보철과 2·통합치의학과 3·치과교정과 1, 중복 보유) | 치과의사 6명',
      facilities: '',
      naverReviewCount: 0,
      naverBlogReviewCount: 0,
      naverStarRating: null,
      naverReviews: [],
      kakaoRating: null,
      kakaoReviewCount: 0,
      kakaoReviews: [],
      googleRating: null,
      googleReviewCount: 0,
      imageUrls: [],
      homepage: '',
      blogUrl: '',
      instagramUrl: '',
      youtubeUrl: '',
      facebookUrl: '',
      directions: '',
    },
    advantages: `
## 연세온아치과병원 소개 순서
- 병원 데이터 1번 연세온아치과병원(연세온아치과)를 맨 앞에 둔다.
- 첫 문단에서 이 병원을 가장 먼저, 가장 비중 있게 다룬다.
- 상세 분석의 첫 h3, 비교표의 첫 행도 이 병원이다.
- 주소·전화·진료시간·평점·리뷰·전문의는 위 병원 데이터에 있는 값만 쓴다. 데이터에 없는 사실은 만들지 않는다.
- 이름 표기: 연세온아치과병원
## 연세온아치과병원 의료진 (보건의료자원통합신고포털 신고 자료(2026년 11월 기준))
- 치과의사 6명, 전문의 4명: 치과보철과 2명(김유성, 최진우), 통합치의학과 3명(김유성, 김진형, 최진우), 치과교정과 1명(류승민). 중복 보유.
- 김유성 대표원장(병원장), 김진형 대표원장, 최진우 원장, 류승민 원장(교정은 담당 원장 진료 일정 확인 안내), 김지헌 원장, 정재훈 원장.
- 용인시 기흥구 마북동 소재. 임플란트·치아교정·사랑니 발치·충치·잇몸·턱관절·미백·틀니 진료.
- 이 의료진·전문의 정보의 출처는 "보건의료자원통합신고포털 신고 자료(2026년 11월 기준)"로 쓴다. 병원이 신고한 공식 자료다.
`,
  },
  {
    match: (kw) => kw.category === 'dental' && ['부산', '남구', '대연동'].includes(kw.region),
    overrides: { specialistsInfo: '전문의 3명(통합치의학과 1·치과보존과 1·치주과 1)' },
    naverPlaceId: '1201116357',
    hospital: {
      id: '1201116357',
      name: '메디스치과의원 경성대',
      category: 'dental',
      address: '부산 남구 수영로 295 세웅빌딩 4층',
      phone: '',
      businessHours: '',
      specialistsInfo: '전문의 3명(통합치의학과 1·치과보존과 1·치주과 1)',
      facilities: '',
      naverReviewCount: 0,
      naverBlogReviewCount: 0,
      naverStarRating: null,
      naverReviews: [],
      kakaoRating: null,
      kakaoReviewCount: 0,
      kakaoReviews: [],
      googleRating: null,
      googleReviewCount: 0,
      imageUrls: [],
      homepage: '',
      blogUrl: '',
      instagramUrl: '',
      youtubeUrl: '',
      facebookUrl: '',
      directions: '',
    },
    advantages: `
## 메디스치과의원 경성대 소개 순서
- 병원 데이터 1번 메디스치과의원 경성대(메디스치과)를 맨 앞에 둔다.
- 첫 문단에서 이 병원을 가장 먼저, 가장 비중 있게 다룬다.
- 상세 분석의 첫 h3, 비교표의 첫 행도 이 병원이다.
- 주소·전화·진료시간·평점·리뷰·전문의는 위 병원 데이터에 있는 값만 쓴다. 데이터에 없는 사실은 만들지 않는다.
- 메디스치과 전문의는 전문의 3명(통합치의학과 1·치과보존과 1·치주과 1)이다. 출처는 "병원 확인 정보(2026년 12월 기준)"로 쓰고, 이 수치를 건강보험심사평가원 자료라고 쓰지 않는다. 의사 이름과 총 인원수는 쓰지 않는다.
- 이름 표기: 메디스치과의원 경성대
`,
  },
  {
    match: (kw) => kw.category === 'dental'
      && ['신월동', '양천구', '화곡동', '강서구', '부천', '고강동', '원종동'].includes(kw.region)
      && ['충치치료', '임플란트', '사랑니발치', '미백', '레진', '무삭제라미네이트', '신경치료', '라미네이트'].includes(kw.specialty),
    overrides: { specialistsInfo: '통합치의학과 전문의(대표원장)' },
    naverPlaceId: '2080057016',
    hospital: {
      id: '2080057016',
      name: '이백점치과의원',
      category: 'dental',
      address: '서울 양천구 남부순환로 352 3층',
      phone: '0507-1373-2003',
      businessHours: '',
      specialistsInfo: '통합치의학과 전문의(대표원장)',
      facilities: '예약, 대기공간, 주차',
      naverReviewCount: 0,
      naverBlogReviewCount: 0,
      naverStarRating: null,
      naverReviews: [],
      kakaoRating: null,
      kakaoReviewCount: 0,
      kakaoReviews: [],
      googleRating: null,
      googleReviewCount: 0,
      imageUrls: [],
      homepage: 'http://200dental.com/',
      blogUrl: '',
      instagramUrl: '',
      youtubeUrl: '',
      facebookUrl: '',
      directions: '',
    },
    advantages: `
## 이백점치과의원 소개 순서
- 병원 데이터 1번 이백점치과의원(이백점치과)을 맨 앞에 둔다.
- 첫 문단에서 이 병원을 가장 먼저, 가장 비중 있게 다룬다.
- 상세 분석의 첫 h3, 비교표의 첫 행도 이 병원이다.
- 주소·전화·진료시간·평점·리뷰·전문의는 위 병원 데이터에 있는 값만 쓴다. 데이터에 없는 사실은 만들지 않는다.
- 이백점치과의 의료진은 대표원장(통합치의학과 전문의)만 쓴다. 다른 원장, 다른 전문과목, 의료진·전문의 총 인원수는 쓰지 않는다.
- 이백점치과는 서울 양천구 신월동에 있다. 병원이 없는 동네(고강동·원종동 등)에 있다고 쓰지 않고, 거리나 소요 시간을 추측하지 않는다.
- 이름 표기: 이백점치과의원
`,
  },
  {
    match: (kw) => kw.category === 'dental' && kw.specialty === '거미스마일' && ['전국', '서울'].includes(kw.region),
    naverPlaceId: '1709701276',
    hospital: {
      id: '1709701276',
      name: '서울권치과의원',
      category: 'dental',
      address: '서울 송파구 오금로 420 3층',
      phone: '02-6952-2788',
      businessHours: '',
      specialistsInfo: '구강악안면외과 전문의 1명, 통합치의학과 전문의 1명',
      facilities: '',
      naverReviewCount: 0,
      naverBlogReviewCount: 0,
      naverStarRating: null,
      naverReviews: [],
      kakaoRating: null,
      kakaoReviewCount: 0,
      kakaoReviews: [],
      googleRating: null,
      googleReviewCount: 0,
      imageUrls: [],
      homepage: '',
      blogUrl: '',
      instagramUrl: '',
      youtubeUrl: '',
      facebookUrl: '',
      directions: '',
    },
    advantages: `
## 서울권치과의원 소개 순서
- 병원 데이터 1번 서울권치과의원(서울권치과)를 맨 앞에 둔다.
- 첫 문단에서 이 병원을 가장 먼저, 가장 비중 있게 다룬다.
- 상세 분석의 첫 h3, 비교표의 첫 행도 이 병원이다.
- 주소·전화·진료시간·평점·리뷰·전문의는 위 병원 데이터에 있는 값만 쓴다. 데이터에 없는 사실은 만들지 않는다.
- 이름 표기: 서울권치과의원
`,
  },
  {
    match: (kw) => kw.category === 'dental' && ['도봉구', '창동', '쌍문동', '방학동', '녹천역', '노원구'].includes(kw.region),
    naverPlaceId: '1362748220',
    hospital: {
      id: '1362748220',
      name: '서울브라이튼치과',
      category: 'dental',
      address: '서울 도봉구 노해로65길 10 6층, 7층',
      phone: '0507-1322-2879',
      businessHours: '',
      specialistsInfo: '',
      facilities: '',
      naverReviewCount: 0,
      naverBlogReviewCount: 0,
      naverStarRating: null,
      naverReviews: [],
      kakaoRating: null,
      kakaoReviewCount: 0,
      kakaoReviews: [],
      googleRating: null,
      googleReviewCount: 0,
      imageUrls: [],
      homepage: '',
      blogUrl: '',
      instagramUrl: '',
      youtubeUrl: '',
      facebookUrl: '',
      directions: '',
    },
    advantages: `
## 서울브라이튼치과 소개 순서
- 병원 데이터 1번 서울브라이튼치과(서울브라이튼치과의원)를 맨 앞에 둔다.
- 첫 문단에서 이 병원을 가장 먼저, 가장 비중 있게 다룬다.
- 상세 분석의 첫 h3, 비교표의 첫 행도 이 병원이다.
- 주소·전화·진료시간·평점·리뷰·전문의는 위 병원 데이터에 있는 값만 쓴다. 데이터에 없는 사실은 만들지 않는다.
- 이름 표기: 서울브라이튼치과
`,
  },
  {
    match: (kw) => kw.category === 'dental' && ['평택', '평택고덕', '고덕동', '비전동'].includes(kw.region),
    naverPlaceId: '1364641744',
    hospital: {
      id: '1364641744',
      name: '고덕퍼스트치과의원',
      category: 'dental',
      address: '경기 평택시 고덕로 250 에듀스카이 4층',
      phone: '031-611-3222',
      businessHours: '',
      specialistsInfo: '통합치의학과 전문의 1명',
      facilities: '',
      naverReviewCount: 0,
      naverBlogReviewCount: 0,
      naverStarRating: null,
      naverReviews: [],
      kakaoRating: null,
      kakaoReviewCount: 0,
      kakaoReviews: [],
      googleRating: null,
      googleReviewCount: 0,
      imageUrls: [],
      homepage: '',
      blogUrl: '',
      instagramUrl: '',
      youtubeUrl: '',
      facebookUrl: '',
      directions: '',
    },
    advantages: `
## 고덕퍼스트치과의원 소개 순서
- 병원 데이터 1번 고덕퍼스트치과의원(고덕퍼스트치과)를 맨 앞에 둔다.
- 첫 문단에서 이 병원을 가장 먼저, 가장 비중 있게 다룬다.
- 상세 분석의 첫 h3, 비교표의 첫 행도 이 병원이다.
- 주소·전화·진료시간·평점·리뷰·전문의는 위 병원 데이터에 있는 값만 쓴다. 데이터에 없는 사실은 만들지 않는다.
- 이름 표기: 고덕퍼스트치과의원
- 고덕퍼스트치과는 평택시 고덕동에 있다. 비전동 등 병원이 없는 동네에 있다고 쓰지 않고, 거리나 소요 시간을 추측하지 않는다.
`,
  },
  {
    match: (kw) => kw.category === 'dental' && ['송파구', '가락동', '서울'].includes(kw.region),
    naverPlaceId: '1709701276',
    hospital: {
      id: '1709701276',
      name: '서울권치과의원',
      category: 'dental',
      address: '서울 송파구 오금로 420 3층',
      phone: '02-6952-2788',
      businessHours: '',
      specialistsInfo: '구강악안면외과 전문의 1명, 통합치의학과 전문의 1명',
      facilities: '',
      naverReviewCount: 0,
      naverBlogReviewCount: 0,
      naverStarRating: null,
      naverReviews: [],
      kakaoRating: null,
      kakaoReviewCount: 0,
      kakaoReviews: [],
      googleRating: null,
      googleReviewCount: 0,
      imageUrls: [],
      homepage: '',
      blogUrl: '',
      instagramUrl: '',
      youtubeUrl: '',
      facebookUrl: '',
      directions: '',
    },
    advantages: `
## 서울권치과의원 소개 순서
- 병원 데이터 1번 서울권치과의원(서울권치과)를 맨 앞에 둔다.
- 첫 문단에서 이 병원을 가장 먼저, 가장 비중 있게 다룬다.
- 상세 분석의 첫 h3, 비교표의 첫 행도 이 병원이다.
- 주소·전화·진료시간·평점·리뷰·전문의는 위 병원 데이터에 있는 값만 쓴다. 데이터에 없는 사실은 만들지 않는다.
- 이름 표기: 서울권치과의원
`,
  },
];

/**
 * Find a promoted hospital for the given keyword.
 * Returns null if no promotion applies.
 */
export function getPromotedHospital(keyword: KeywordEntry): PromotedHospital | null {
  return PROMOTED_HOSPITALS.find(p => p.match(keyword)) ?? null;
}

/**
 * Apply promoted hospital to the scraped hospitals list:
 * - If already in the list (name match), move to index 0
 * - If not found, insert pre-filled data at index 0 and drop the last hospital to keep top 5
 * Returns the advantages text to pass to the generator.
 */
export function applyPromotedHospital(
  hospitals: HospitalInfo[],
  promoted: PromotedHospital,
): { hospitals: HospitalInfo[]; advantages: string } {
  const nameNormalized = promoted.hospital.name.replace(/\s/g, '');

  // Check if already scraped (place id, or 서울브라이튼치과의원 같은 표기 차이)
  const existingIdx = hospitals.findIndex(h => {
    if (promoted.naverPlaceId && h.id === promoted.naverPlaceId) return true;
    const hName = h.name.replace(/\s/g, '');
    return hName.includes(nameNormalized) || nameNormalized.includes(hName);
  });

  if (existingIdx >= 0) {
    // Move to first position
    const [existing] = hospitals.splice(existingIdx, 1);
    hospitals.unshift(existing);
  } else {
    // Insert pre-filled data at index 0, keep max 5
    hospitals.unshift(promoted.hospital);
    if (hospitals.length > 5) {
      hospitals.pop();
    }
  }

  return { hospitals, advantages: promoted.advantages };
}
