export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-white p-4 overflow-hidden selection:bg-[#68D9A6] selection:text-white">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-white bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]">
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-[#68D9A6] opacity-20 blur-[100px]"></div>
         <div className="absolute right-0 bottom-0 -z-10 h-[310px] w-[310px] rounded-full bg-[#FBBF24] opacity-20 blur-[100px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-[400px]">
        {children}
      </div>
    </div>
  );
}
