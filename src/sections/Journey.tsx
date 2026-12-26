import portrait from '../assets/portrait.webp';
import { BrushWord } from '../components/Brush';
import { DragTrack } from '../components/DragTrack';
import { Br, FadeUp, Headline, onImageError } from '../components/ui';
import { coverSrc, projectById } from '../data/projects';
import { NOTES } from '../data/site';
import { cn } from '../utils/cn';

const TINTS = ['#ff00ff', '#ff4500', '#1878ff', '#0fe646', '#bc35ff', '#000000'];

export function Journey() {
  return (
    <section id="s-journey" data-scene="light" data-line="0.2" className="journey pb-[clamp(72px,5.4vw,140px)] pt-[clamp(96px,11vw,260px)]">
      <div className="px-5 text-center">
        <Headline label="Great work is built through clarity, visual instinct and honest craft." className="h-chapter">
          Great work is built <Br />
          through
          <span className="inline-photo duotone">
            <img src={portrait} alt="" className="h-full w-full object-cover object-[50%_26%]" />
          </span>
          clarity, <Br />
          instinct and honest craft.
        </Headline>
        <FadeUp className="mt-[clamp(20px,2vw,44px)]">
          <p className="lead mx-auto max-w-[30em]">Assalam-o-Alaikum, I’m Usama. Here is how I got here, and what you can expect.</p>
        </FadeUp>
      </div>

      <h3 className="mono mb-7 mt-[var(--label-gap)] text-center">[ The journey ]</h3>

      <DragTrack label="The journey" speed={24} gap="clamp(10px, 1.25vw, 28px)" inset="var(--edge)">
        {() =>
          NOTES.map((note, i) => (
            <article key={note.word} className="note">
              <BrushWord text={note.word} seed={i + 11} drawn color={TINTS[i]} className="h-[clamp(40px,3.5vw,76px)] w-auto self-start" />
              <p className="mb-8 mt-[clamp(20px,1.9vw,40px)] text-[clamp(17.5px,1.42vw,32px)] font-[450] leading-[1.34] tracking-[-0.014em]">{note.text}</p>
              <footer className="mt-auto flex items-center gap-3.5">
                <span className={cn('block h-[clamp(44px,3.8vw,80px)] w-[clamp(44px,3.8vw,80px)] shrink-0 overflow-hidden rounded-full', !note.thumb && 'duotone')}>
                  <img
                    src={note.thumb ? coverSrc(projectById(note.thumb), 404) : portrait}
                    alt=""
                    loading="lazy"
                    draggable={false}
                    onError={onImageError}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: note.thumb ? '60% 50%' : '50% 20%' }}
                  />
                </span>
                <div className="text-[clamp(13.5px,1.02vw,22px)] leading-[1.3] tracking-[-0.01em]">
                  <span className="block font-bold">{note.title}</span>
                  <span className="block opacity-50">{note.meta}</span>
                </div>
              </footer>
            </article>
          ))
        }
      </DragTrack>
    </section>
  );
}
