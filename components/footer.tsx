"use client"

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { DUR, EASE } from "@/lib/motion/tokens";
interface icon {
    href: string;
    icon: string;
    id: number;
    name: string
}
interface li {
    href: string;
    title: string;
    id: number
}
interface ul {
    header: string;
    lis: li[];
    id: number
}
const Footer = () => {
    const [icons, setIcons] = useState<icon[]>([])
    const [uls, setUls] = useState<ul[]>([])
    const root = useRef<HTMLElement>(null)

    // The columns rise in once as the footer comes into view.
    // Waits for the link columns: starting earlier and restarting when they arrive would hide
    // a column that had already appeared.
    useGSAP(() => {
        if (!uls.length) return
        const mm = gsap.matchMedia()
        mm.add("(prefers-reduced-motion: no-preference)", () => {
            // Same starting pose as globals.css gives [data-footer-col] before this runs.
            gsap.fromTo("[data-footer-col]", { y: 24, autoAlpha: 0 }, {
                y: 0,
                autoAlpha: 1,
                duration: DUR.md,
                ease: EASE.enter,
                stagger: 0.08,
                scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
            })
        })
    }, { scope: root, dependencies: [uls.length], revertOnUpdate: true })
    useEffect(() => {

        setIcons([{
            href: 'https://www.facebook.com/',
            icon: '/footer-icons/facebook.png',
            id: 1,
            name: "facebook"
        }, {
            href: 'https://www.instagram.com/',
            icon: '/footer-icons/instagram.png',
            id: 2,
            name: "instagram"
        }, {
            href: 'https://www.github.com/',
            icon: '/footer-icons/github.png',
            id: 3,
            name: "github"
        }, {
            href: 'https://www.x.com/',
            icon: '/footer-icons/twitter.png',
            id: 4,
            name: "x"
        },])

        setUls([
            {
                header: ' company',
                id: 1,
                lis: [
                    {
                        title: "about",
                        href: '/',
                        id: 1
                    },
                    {
                        title: "features",
                        href: '/',
                        id: 2
                    },
                    {
                        title: "works",
                        href: '/',
                        id: 3
                    },
                    {
                        title: "career",
                        href: '/',
                        id: 4
                    },
                ]
            },
            {
                header: ' help',
                id: 2,
                lis: [
                    {
                        title: "customer support",
                        href: '/',
                        id: 1
                    },
                    {
                        title: "delivery details",
                        href: '/',
                        id: 2
                    },
                    {
                        title: "terms & conditions",
                        href: '/',
                        id: 3
                    },
                    {
                        title: "privacy policy",
                        href: '/',
                        id: 4
                    },
                ]
            },
            {
                header: ' faq',
                id: 3,
                lis: [
                    {
                        title: "account",
                        href: '/',
                        id: 1
                    },
                    {
                        title: "manage deliveries",
                        href: '/',
                        id: 2
                    },
                    {
                        title: "orders",
                        href: '/',
                        id: 3
                    },
                    {
                        title: "payments",
                        href: '/',
                        id: 4
                    },
                ]
            },
            {
                header: ' resources',
                id: 4,
                lis: [
                    {
                        title: "free ebooks",
                        href: '/',
                        id: 1
                    },
                    {
                        title: "development toturial",
                        href: '/',
                        id: 2
                    },
                    {
                        title: "how to blog",
                        href: '/',
                        id: 3
                    },
                    {
                        title: "youtube playlist",
                        href: '/',
                        id: 4
                    },
                ]
            },
        ])
    }, [])
    return (
        <footer ref={root} className="flex max-h-screen flex-col bg-ink text-linen">
            <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-16 overflow-y-auto px-5 pt-16 sm:px-8 lg:gap-24 lg:px-10 lg:pt-24">
                <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
                    <div data-footer-col className="flex flex-col gap-8 lg:col-span-4">
                        <p className="max-w-[16ch] font-serif text-[40px] leading-[1] lg:text-[52px]">
                            Dressed, furnished <em>and charged.</em>
                        </p>
                        <p className="max-w-[340px] text-[14px] leading-relaxed text-linen/60">
                            We have clothes that suits your style and which you’re proud to wear. From women to men.
                        </p>
                        <ul className="flex gap-5">
                            {icons.map((e) => (
                                <li key={e.id}>
                                    <Link
                                        href={e.href}
                                        aria-label={e.name}
                                        className="group grid h-11 w-11 place-items-center border border-linen/20 transition-colors duration-500 ease-move hover:border-linen hover:bg-linen"
                                    >
                                        <Image src={e.icon} width={16} height={16} alt="" className="opacity-80 invert transition group-hover:invert-0" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-8">
                        {uls.map((ul) => (
                            <div key={ul.id} data-footer-col>
                                <h2 className="pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-linen/50">{ul.header.trim()}</h2>
                                <ul className="flex flex-col">
                                    {ul.lis.map((item) => (
                                        <li key={item.id}>
                                            <Link href={item.href} className="inline-flex min-h-[36px] items-center text-[14px] capitalize text-linen/80 transition-colors hover:text-linen">
                                                {item.title}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>


                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-linen/15 py-6 font-mono text-[11px] uppercase tracking-[0.12em] text-linen/50">
                    <span>© Shop.co</span>
                    <span>Clothes · Electronics · Furniture · Accessories</span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
