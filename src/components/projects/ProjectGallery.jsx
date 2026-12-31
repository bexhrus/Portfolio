"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { LuMonitor, LuSmartphone, LuX } from "react-icons/lu";

export default function ProjectGallery({ project, text, open, onClose, onClosed, returnFocus }) {
  const [mobile, setMobile] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}
      onOpenChangeComplete={(next) => { if (!next) onClosed(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="gallery-backdrop" />
        <Dialog.Popup className="gallery-popup" finalFocus={returnFocus}>
          <div className="gallery-head">
            <div>
              <Dialog.Title className="gallery-title">{project.name}</Dialog.Title>
              <Dialog.Description className="gallery-description">{text.gallery}</Dialog.Description>
            </div>
            <Dialog.Close className="icon-button" aria-label={text.close}><LuX aria-hidden="true" /></Dialog.Close>
          </div>
          {project.mobile && (
            <div className="gallery-switch" role="group" aria-label={text.gallery}>
              <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)}>
                <LuMonitor aria-hidden="true" />{text.desktop}
              </button>
              <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)}>
                <LuSmartphone aria-hidden="true" />{text.mobile}
              </button>
            </div>
          )}
          <div className={`gallery-shot ${mobile ? "gallery-shot-mobile" : ""}`}>
            <Image src={mobile ? project.mobile : project.desktop} alt={`${project.name} — ${mobile ? text.mobile : text.desktop}`}
              fill sizes={mobile ? "260px" : "(max-width: 920px) 94vw, 820px"} />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
