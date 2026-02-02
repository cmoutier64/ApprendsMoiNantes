import Header from "@/components/Header";

export default function AuthLayout({ children }) {
  return (
    <>
      <Header />
      <div className="bg-base-200 overflow-hidden">
        {children}
      </div>
    </>
  );
}
