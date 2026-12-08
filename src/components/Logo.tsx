import logo2x from '../assets/figma/logo@2x.png';
import logo3x from '../assets/figma/logo@3x.png';

/** 랜딩 Nav 로고 (197 × 49): 캐릭터 + MoaNyang 글자(M 고양이 귀, o 발바닥) + 아래 받침 막대. 원본은 12/3 디자인 갭 회의록 */
export function Logo() {
  return (
    <img
      className="block h-[49px] w-[197px] max-w-none"
      src={logo2x}
      srcSet={`${logo2x} 2x, ${logo3x} 3x`}
      width={197}
      height={49}
      alt=""
    />
  );
}
