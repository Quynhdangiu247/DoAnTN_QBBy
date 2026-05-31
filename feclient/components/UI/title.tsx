import Image from "next/image";

function Title({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center gap-3 font-serif">
      
      <Image
        src="/image/iconTitle.png"
        alt="leaf"
        width={40}
        height={40}
      />

      {/* Title */}
      <h2 className="text-5xl font-serif text-center">
        {title}
      </h2>

      <Image
        src="/image/iconTitle.png"
        alt="leaf"
        width={40}
        height={40}
        className="rotate-180"
      />

    </div>
  );
}

export default Title;