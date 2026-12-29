import type { Metadata } from "next";
import { Button } from "@/components/Button";
import Message from "@/components/Message";

export const metadata: Metadata = {
  title: "Page not found",
  description: "That page isn’t here. See the Mio Social menu, or head back home.",
};

export default function NotFound() {
  return (
    <Message
      title="this cup’s empty"
      buttons={
        <>
          <Button href="/">Back home</Button>
          <Button href="/menu" look="sticker">
            See the menu
          </Button>
        </>
      }
    >
      That page isn’t on the menu. Pick something fresh instead.
    </Message>
  );
}
