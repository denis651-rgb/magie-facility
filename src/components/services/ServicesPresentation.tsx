"use client";
import PageText from "@/components/visual-editor/PageText";
import {usePageVisual} from "@/components/visual-editor/PageVisualContext";
import PageHeroImage from "@/components/visual-editor/PageHeroImage";
type Props = {
  introTitle?: string | null;
  introText?: string | null;
  approachTitle?: string | null;
  approachText?: string | null;
  photo?: { src: string; alt: string; focalX?: number | null; focalY?: number | null };
};
export default function ServicesPresentation({
  introTitle,
  introText,
  approachTitle,
  approachText,
  photo,
}: Props) {
  const editor=usePageVisual();
  const showPhoto = Boolean(photo || editor?.editable || editor?.page.servicesContent?.presentationImage);
  return (
    <div className={`service-copy services-presentation${showPhoto ? " services-presentation--with-photo" : ""}`}>
      {showPhoto && <div className="services-presentation__media" data-site-reveal={!editor ? "image" : undefined}>
        <PageHeroImage path="servicesContent.presentationImage" className="services-presentation__photo" src={photo?.src} alt={photo?.alt ?? ""} loading="lazy" sizes="auto, (max-width: 720px) 90vw, 40vw" style={{objectPosition: `${photo?.focalX ?? 50}% ${photo?.focalY ?? 50}%`}}/>
      </div>}
      <div className="services-presentation__copy">
      {(introTitle || introText || editor) && (
        <div className="services-presentation__block" data-site-reveal={!editor ? "right" : undefined}>
          {(introTitle || editor) && <PageText as="h2" path="servicesContent.introTitle" label="Título de presentación" value={introTitle || ""} />}
          {(introText || editor) && <PageText as="p" path="servicesContent.introText" label="Presentación de Servicios" value={introText || ""} multiline />}
        </div>
      )}
      {(approachTitle || approachText || editor) && (
        <div className="services-presentation__block" data-site-reveal={!editor ? "up" : undefined}>
          {(approachTitle || editor) && <PageText as="h2" path="servicesContent.approachTitle" label="Título de propuesta" value={approachTitle || ""} />}
          {(approachText || editor) && <PageText as="p" path="servicesContent.approachText" label="Propuesta de Servicios" value={approachText || ""} multiline />}
        </div>
      )}
      </div>
    </div>
  );
}
