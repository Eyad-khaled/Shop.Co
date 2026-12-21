/** Skeleton plates the same size as the real cards, so nothing jumps when products arrive. */
const Loading = () => {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-24 sm:px-8 lg:px-10" aria-busy="true" aria-label="Loading products">
      <div className="border-b border-hairline pb-8 pt-10 lg:pb-12 lg:pt-16">
        <div className="h-3 w-48 animate-pulse bg-stone" />
        <div className="mt-5 h-[64px] w-2/3 animate-pulse bg-stone sm:h-[96px] lg:h-[140px]" />
      </div>
      <div className="h-[69px] border-b border-hairline" />
      <div className="flex gap-12 pt-8 lg:pt-10">
        <div className="hidden w-[240px] shrink-0 lg:block" />
        <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className={`flex flex-col gap-3 ${i === 0 ? "col-span-2 lg:row-span-2" : ""}`}>
              <div className={`aspect-[4/5] animate-pulse bg-stone ${i === 0 ? "lg:aspect-auto lg:flex-1" : ""}`} />
              <div className="h-3 w-1/3 bg-stone" />
              <div className="h-5 w-2/3 bg-stone" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Loading;
