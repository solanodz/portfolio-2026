"use client";

import { Play, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

import { trackEvent } from "@/lib/analytics";
import type { ProjectFilm as Film } from "../data";

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";

/**
 * A still from a film that grows into the player and shrinks back into place.
 * Still and player share the 16:9 shape, so the move is a plain transform
 * from one rectangle to the other. The video loads only when someone asks.
 */
export function ProjectFilm({ project, film }: { project: string; film: Film }) {
  const [open, setOpen] = useState(false);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closingRef = useRef(false);

  /** Moves the player between the still's place and its own. */
  function move(direction: "in" | "out") {
    const player = playerRef.current;
    const thumb = thumbRef.current;
    if (!player || !thumb) return;

    // Closing mid-way starts from where the player is now, not from the end.
    const now = getComputedStyle(player);
    const current = { transform: now.transform, opacity: now.opacity };
    const shade = shadeRef.current ? getComputedStyle(shadeRef.current).opacity : "1";
    player.getAnimations().forEach((animation) => animation.cancel());
    shadeRef.current?.getAnimations().forEach((animation) => animation.cancel());

    const from = thumb.getBoundingClientRect();
    const to = player.getBoundingClientRect();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const away = still
      ? { transform: "none", opacity: 0 }
      : {
          transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`,
          opacity: 1,
        };
    const home = { transform: "none", opacity: 1 };
    const entering = direction === "in";
    const options: KeyframeAnimationOptions = {
      duration: still ? 150 : entering ? 360 : 260,
      easing: EASE_OUT,
      fill: entering ? "none" : "forwards",
    };

    shadeRef.current?.animate(
      entering ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: shade }, { opacity: 0 }],
      options,
    );
    return player.animate(entering ? [away, home] : [current, away], options);
  }

  function show() {
    trackEvent("project_film_open", { project });
    closingRef.current = false;
    // Keeps the page from shifting when its scrollbar goes away.
    const root = document.documentElement;
    root.style.setProperty(
      "--scrollbar",
      `${window.innerWidth - root.clientWidth}px`,
    );
    dialogRef.current?.showModal();
    move("in");
    setOpen(true);
    // Refused autoplay is fine: the player shows its own controls.
    videoRef.current?.play().catch(() => {});
  }

  function close() {
    if (closingRef.current) return;
    closingRef.current = true;
    videoRef.current?.pause();
    const animation = move("out");
    if (!animation) return dialogRef.current?.close();
    animation.onfinish = () => dialogRef.current?.close();
  }

  /** Runs however the dialog closed, including a browser-forced Escape. */
  function onClosed() {
    setOpen(false);
    videoRef.current?.pause();
    for (const element of [playerRef.current, shadeRef.current]) {
      element?.getAnimations().forEach((animation) => animation.cancel());
    }
  }

  return (
    <>
      <button type="button" className="film" onClick={show}>
        <span ref={thumbRef} className="film-still" data-open={open}>
          <Image
            src={film.poster}
            alt=""
            width={320}
            height={180}
            className="size-full object-cover"
          />
          <span className="film-play" aria-hidden>
            <Play className="size-3.5 fill-current" strokeWidth={0} />
          </span>
        </span>
        <span className="flex flex-col text-left text-sm">
          <span className="text-text">
            <span className="sr-only">Play {project} film: </span>
            {film.title}
          </span>
          <span className="text-muted tabular-nums">{film.seconds} seconds</span>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        className="film-dialog"
        aria-label={`${project}: ${film.title}`}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={onClosed}
      >
        <div ref={shadeRef} className="film-shade" onClick={close} />
        <button type="button" aria-label="Close" className="film-close" onClick={close}>
          <X aria-hidden className="size-5" strokeWidth={1.5} />
        </button>
        <div ref={playerRef} className="film-player">
          <video
            ref={videoRef}
            src={film.src}
            poster={film.poster}
            preload="none"
            controls
            playsInline
            className="size-full"
          />
        </div>
      </dialog>
    </>
  );
}
