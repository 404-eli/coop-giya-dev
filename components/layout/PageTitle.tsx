type PageTitleProps = {
  title: string;
  subtitle?: string;
};

export default function PageTitle({ title, subtitle }: PageTitleProps) {
  return (
    <>
      <h2 className="m-0 font-head text-[22px] leading-[1.2] font-medium text-ink-2">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-1.5 mb-0 font-head text-[13.5px] leading-[normal] tracking-[0.01em] text-violet-ink">
          {subtitle}
        </p>
      ) : null}
    </>
  );
}
