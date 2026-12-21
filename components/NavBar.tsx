"use client";
import Link from "next/link";
import { Dialog } from "primereact/dialog";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import SideBar from "./sidebar";
import { SearchOverlay } from "./SearchOverlay";
import { LogoutButton } from "./logout-button";
import { RootState } from "@/app/store/store";
import { useSelector } from "react-redux";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reducedMotion";
import { DUR, EASE } from "@/lib/motion/tokens";
import { TransitionLink, usePageTransition } from "@/lib/motion/PageTransition";

export interface Item {
  name: string;
  href: string;
}

const CATEGORY_LINKS = ["clothes", "electronics", "furniture", "accessories"];

const CategoryLinks = ({ pathname }: { pathname?: string }) =>
  CATEGORY_LINKS.map((name) => {
    const href = `/all-products/${name}`;
    const active = pathname === href;
    return (
      <li key={name} data-nav-item>
        <TransitionLink
          href={href}
          label={name}
          data-active={active}
          aria-current={active ? "page" : undefined}
          className="link-underline capitalize"
        >
          {name}
        </TransitionLink>
      </li>
    );
  });

/** Reading the pathname is dynamic under cacheComponents, so the active state renders in its own Suspense boundary. */
const ActiveCategoryLinks = () => <CategoryLinks pathname={usePathname()} />;

const NavBar = () => {
  const cart = useSelector((state: RootState) => state.CartReducer.items);
  const router = useRouter();
  //vars
  const items: Item[] = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "#categories" },
    // { name: 'About', href: '/about' },
    // { name: 'Contact', href: '/contact' },
  ];
  //states
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userImageUrl, setUserImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [IsSideBarOpen, setIsSideBarOpen] = useState<boolean>(false);
  const sidebarRef = useRef<HTMLDivElement | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const nav = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const lastCount = useRef<number | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Entrance is a CSS animation (.nav-rise in globals.css): changing these nodes from JS before the
  // Suspense-wrapped links hydrate would cause a hydration mismatch.

  // Bag count rolls up when items are added, like an odometer.
  useGSAP(
    () => {
      if (!isMounted || !count.current) return;
      if (lastCount.current !== null && lastCount.current !== totalCartItems && !prefersReducedMotion()) {
        gsap.fromTo(
          count.current,
          { yPercent: totalCartItems > lastCount.current ? 100 : -100 },
          { yPercent: 0, duration: DUR.sm, ease: EASE.enter },
        );
        gsap.fromTo(count.current, { color: "#6E2A22" }, { color: "#151413", duration: 1.4, delay: 0.6 });
      }
      lastCount.current = totalCartItems;
    },
    { dependencies: [totalCartItems, isMounted] },
  );

  //isuser logged in or not
  useEffect(() => {
    const supabase = createClient();

    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setIsLoggedIn(!!user);

      if (user?.user_metadata?.avatar_url) {
        setUserImageUrl(user.user_metadata.avatar_url);
      }

      setLoading(false);
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;

      setIsLoggedIn(!!user);

      if (user?.user_metadata?.avatar_url) {
        setUserImageUrl(user.user_metadata.avatar_url);
      } else {
        setUserImageUrl(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  //watchers
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        setIsSideBarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  //Functions
  const navigateTo = usePageTransition();
  const handleShopClick = (href: string) => {
    // On the home page "Shop" scrolls to the categories; anywhere else it opens the shop index.
    if (document.querySelector(href)) {
      gsap.to(window, { scrollTo: href, duration: 2, ease: "power1.out" });
    } else {
      navigateTo("/all-products", "Shop");
    }
  };
  const handleCartClick = () => {
    if (!isLoggedIn) {
      setDialogVisible(true);
    } else {
      router.push("/cart");
    }
  };

  return (
    <div ref={nav} id="nav" className="fixed left-0 top-0 z-50 w-full border-b border-hairline bg-linen">
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-ink/30 transition-opacity duration-500 lg:hidden ${
          IsSideBarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <nav className="relative mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10" aria-label="Main">
        <div className="flex items-center gap-3 overflow-hidden">
          <button
            type="button"
            data-nav-item
            aria-label="Open menu"
            aria-expanded={IsSideBarOpen}
            className="-ml-2 grid h-11 w-11 place-items-center lg:hidden"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={() => setIsSideBarOpen(!IsSideBarOpen)}
          >
            <svg width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M0 1h20M0 11h20" />
            </svg>
          </button>
          <Link href="/" data-nav-item className="font-mono text-[14px] font-medium tracking-[0.42em]" aria-label="Shop.co home">
            SHOP.CO
          </Link>
        </div>

        <ul className="hidden items-center gap-8 overflow-hidden text-[14px] lg:flex">
          <li data-nav-item>
            <button type="button" className="link-underline" onClick={() => handleShopClick(items[1].href)}>
              Shop
            </button>
          </li>
          <li data-nav-item aria-hidden="true" className="h-3 w-px bg-hairline" />
          <Suspense fallback={<CategoryLinks />}>
            <ActiveCategoryLinks />
          </Suspense>
        </ul>

        <div className="flex items-center gap-3 overflow-hidden text-[14px] sm:gap-5">
          <SearchOverlay />
          {loading ? (
            <span data-nav-item className="block h-4 w-14 animate-pulse bg-stone" aria-hidden="true" />
          ) : isLoggedIn ? (
            <div data-nav-item className="flex items-center gap-3">
              <LogoutButton />
              {userImageUrl && (
                <Image src={userImageUrl} alt="Your account" className="hidden rounded-full sm:block" width={28} height={28} />
              )}
            </div>
          ) : (
            <div data-nav-item className="flex items-center gap-5">
              <Link href="/auth/login" className="link-underline">
                Sign in
              </Link>
              <Link href="/auth/sign-up" className="link-underline hidden sm:inline">
                Sign up
              </Link>
            </div>
          )}

          <button type="button" data-nav-item className="flex min-h-[44px] items-center gap-1.5" onClick={handleCartClick}>
            Bag
            <span className="inline-flex overflow-hidden font-mono tabular-nums">
              (
              <span ref={count} data-testid="cart-count" className="inline-block">
                {isMounted ? totalCartItems : 0}
              </span>
              )
            </span>
          </button>
        </div>

        <SideBar
          ref={sidebarRef}
          isOpen={IsSideBarOpen}
          setIsOpen={setIsSideBarOpen}
          items={items}
        />
      </nav>

      <Dialog
        visible={dialogVisible}
        style={{ width: "min(92vw, 480px)" }}
        header={<span className="font-serif text-[32px] font-normal leading-none">Your bag</span>}
        onHide={() => {
          if (!dialogVisible) return;
          setDialogVisible(false);
        }}
        pt={{
          root: { className: "bg-linen border border-ink rounded-none shadow-none" },
          header: { className: "bg-linen px-6 pt-6 pb-2 flex items-center justify-between" },
          content: { className: "bg-linen px-6 pb-6" },
          mask: { className: "bg-ink/40" },
        }}
      >
        <div className="flex flex-col gap-6">
          <p className="text-[15px] leading-relaxed text-ink/80">
            To view your bag, please sign in or create an account. Your bag is saved to your account, so you can pick
            it up on any device.
          </p>
          <div className="flex gap-3" onClick={() => setDialogVisible(false)}>
            <Link
              href="/auth/login"
              className="grid min-h-[48px] flex-1 place-items-center border border-ink text-[13px] font-medium transition-colors duration-500 ease-move hover:bg-ink hover:text-linen"
            >
              Sign in
            </Link>
            <Link
              href="/auth/sign-up"
              className="grid min-h-[48px] flex-1 place-items-center bg-ink text-[13px] font-medium text-linen transition-colors duration-500 ease-move hover:bg-ink-soft"
            >
              Create account
            </Link>
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default NavBar;
