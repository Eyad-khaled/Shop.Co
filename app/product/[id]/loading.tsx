/** Product page skeleton: same proportions as the gallery and details column, so nothing jumps on load. */
const Loading = () => (
  <div className="mx-auto w-full max-w-[1440px] animate-pulse px-5 pb-24 sm:px-8 lg:px-10" aria-busy="true" aria-label="Loading product">
    <div className="py-6 lg:py-8">
      <div className="h-3 w-48 bg-stone" />
    </div>
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="flex flex-col-reverse gap-3 lg:col-span-7 lg:flex-row lg:gap-4">
        <div className="flex gap-2 lg:flex-col">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[80px] w-[64px] bg-stone lg:h-[100px] lg:w-[80px]" />
          ))}
        </div>
        <div className="aspect-[4/5] flex-1 bg-stone" />
      </div>
      <div className="flex flex-col gap-6 lg:col-span-5 lg:pt-2">
        <div className="h-3 w-24 bg-stone" />
        <div className="h-14 w-4/5 bg-stone" />
        <div className="h-14 w-1/2 bg-stone" />
        <div className="h-20 w-full bg-stone" />
        <div className="h-24 w-full bg-stone" />
        <div className="h-14 w-full bg-stone" />
      </div>
    </div>
  </div>
);

export default Loading;
