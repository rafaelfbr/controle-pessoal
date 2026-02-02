import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <SignUp 
      path="/sign-up" 
      appearance={{
        layout: {
          socialButtonsPlacement: 'bottom',
          socialButtonsVariant: 'iconButton',
        },
        variables: {
          colorPrimary: '#68D9A6',
          colorTextOnPrimaryBackground: '#171717',
        },
        elements: {
          card: "shadow-none border border-slate-200 rounded-2xl",
          headerTitle: "text-2xl font-bold tracking-tight text-slate-900",
          headerSubtitle: "text-slate-500",
          formButtonPrimary: "bg-[#68D9A6] hover:bg-[#5BC895] text-slate-900",
          footerActionLink: "text-[#68D9A6] hover:text-[#5BC895]"
        }
      }}
    />
  );
}
