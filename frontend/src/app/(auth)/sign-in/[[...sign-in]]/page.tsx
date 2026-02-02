import { SignIn } from "@clerk/nextjs";
import { BrandLogo } from "@/components/brand-logo";

export default function Page() {
  return (
    <div className="flex flex-col items-center gap-6">
        <BrandLogo className="mb-2 scale-125" />
        <SignIn 
        path="/sign-in" 
        appearance={{
            layout: {
            socialButtonsPlacement: 'bottom',
            socialButtonsVariant: 'iconButton',
            },
            variables: {
            colorPrimary: '#68D9A6',
            colorTextOnPrimaryBackground: '#171717', // Dark text on light green button
            },
            elements: {
            card: "shadow-none border border-slate-200 rounded-2xl",
            headerTitle: "text-2xl font-bold tracking-tight text-slate-900",
            headerSubtitle: "hidden",
            formButtonPrimary: "bg-[#68D9A6] hover:bg-[#5BC895] text-slate-900",
            footerActionLink: "!hidden",
            footerActionText: "!hidden",
            footerAction: "!hidden",
            footer: "!hidden" 
            }
        }}
        />
    </div>
  );
}
