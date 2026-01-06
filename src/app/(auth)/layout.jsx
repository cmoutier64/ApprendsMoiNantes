import Header from "@/components/Header";

export default function AuthLayout({ children }) {
  return (
    <>
        <Header/>
        <div className="bg-base-200 mt-16 overflow-hidden">
          {children}
        </div>  
    </>
  );
}
