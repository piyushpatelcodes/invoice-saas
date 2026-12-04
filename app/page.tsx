import Image from "next/image";

export default function Home() {
  return (
    <div className="p-8 justify-center items-center flex flex-col flex-1 ">
      <Image src="/images/meta-logo2.png" width="100" height="100" alt="logo" className="drop-shadow-[0_10px_10px_rgba(0,0,0,0.9)]" />
      Landing Page by @piyushpatelcodes
       <a
        href="/dashboard"
        className="text-xs m-4 rounded-full py-2 px-3 bg-white text-primary-darkblue hover:invert-100 ease-in-out duration-500"
      >
        Go To Dashboard{" "}
        <span className="rounded-full py-1 px-2 bg-darkblue-900 text-white ml-2">
          →
        </span>
      </a>
    </div>
  );
}
