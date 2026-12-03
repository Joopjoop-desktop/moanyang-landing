import logo2x from '../assets/figma/logo@2x.png';
import logo3x from '../assets/figma/logo@3x.png';

/** Figma 랜딩 Nav 로고 (Group 1321317983, 199 × 49): 캐릭터 + MoaNyang 글자 + 아래 받침 막대 */
export function Logo() {
  return (
    <img
      className="block h-[49px] w-[199px] max-w-none"
      src={logo2x}
      srcSet={`${logo2x} 2x, ${logo3x} 3x`}
      width={199}
      height={49}
      alt=""
    />
  );
}
