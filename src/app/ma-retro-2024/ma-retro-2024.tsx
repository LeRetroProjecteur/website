import Link from "next/link";

import { MiddleColumn } from "@/components/articles/articles";
import { ThreeColumnPage } from "@/components/layout/page";
import { BodyCopy } from "@/components/typography/typography";

// The Ma Rétro 2024 poll is closed: this page is read-only and no longer
// submits answers to the trigger_upload_poll_data_to_db Cloud Function.
export default function MaRetro2024() {
  return (
    <ThreeColumnPage>
      <MiddleColumn>
        <BodyCopy className="flex flex-col gap-y-10px">
          <div>
            L&apos;année 2024 a été{" "}
            <Link href="/coeur" className="underline">
              riche en ressorties cinéma
            </Link>
            . Et vous, quels ont été vos coups de cœur de l&apos;année&nbsp;? En
            cette saison des tops à-tout-va, Le Rétro Projecteur vous proposait
            de concocter un petit classement de vos plus belles
            découvertes&nbsp;!
          </div>
          <div className="font-semibold">
            Le sondage Ma Rétro 2024 est désormais clos. Merci à toutes et à
            tous pour votre participation&nbsp;!
          </div>
        </BodyCopy>
      </MiddleColumn>
    </ThreeColumnPage>
  );
}
