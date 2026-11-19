import BagProvider from "@/components/store/BagProvider";
import BagDrawer from "@/components/store/BagDrawer";
import BagToast from "@/components/store/BagToast";

// The order and checkout pages share one bag.
export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return (
    <BagProvider>
      {children}
      <BagDrawer />
      <BagToast />
    </BagProvider>
  );
}
