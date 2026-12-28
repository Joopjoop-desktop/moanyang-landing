import { motion } from 'motion/react';
import characterStart from '../../assets/figma/character-start.png';
import characterOpenMouth from '../../assets/figma/character-open-mouth.png';
import characterEating from '../../assets/figma/character-eating.png';
import characterDefault from '../../assets/figma/character-default.png';

/**
 * Figma '캐릭터 최종'의 네 가지 표정 (앱과 같은 규칙)
 *   eating    — 먹이를 정리하는 동안
 *   openMouth — 먹이 칸에 글이 있거나, 글을 끌고 칸 위에 있을 때
 *   default   — 그 밖에 오늘 안 끝낸 일이 있을 때 (데모 달력의 오늘에는 늘 할 일이 있습니다)
 *   start     — 아무것도 없을 때
 */
export type CatMood = 'start' | 'openMouth' | 'eating' | 'default';

const MOODS: Record<CatMood, string> = {
  start: characterStart,
  openMouth: characterOpenMouth,
  eating: characterEating,
  default: characterDefault,
};

/**
 * 모아냥 캐릭터. 네 표정을 모두 겹쳐 두고 지금 표정만 보여줍니다
 * (처음 바뀔 때 이미지를 새로 불러오느라 깜빡이지 않도록).
 */
export function CatFace({ mood }: { mood: CatMood }) {
  return (
    // 부모 크기에 맞춰 늘어납니다
    <span className="relative block size-full">
      {(Object.keys(MOODS) as CatMood[]).map((m) => (
        <motion.img
          key={m}
          // 내보낸 이미지에 그림자 여백이 조금 있어 칸을 꽉 채웁니다
          className="absolute inset-0 size-full max-w-none origin-[50%_80%] object-contain"
          src={MOODS[m]}
          alt=""
          initial={false}
          animate={m === mood ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
          transition={{
            opacity: { duration: 0.15 },
            scale: { type: 'spring', stiffness: 420, damping: 22 },
          }}
        />
      ))}
    </span>
  );
}
