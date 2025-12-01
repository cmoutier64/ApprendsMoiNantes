import Header from "@/components/Header";

export default function AuthLayout({ children }) {
  return (
    <>
        <Header/>
        <div className="flex justify-center items-center min-h-screen bg-base-200 mt-16">
          {children}
        </div>  
    </>
  );
}
