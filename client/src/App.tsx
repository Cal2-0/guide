import { lazy, Suspense, useEffect, useState } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { Search, Sun, Moon, Layers } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { Modal, Logo } from "@/components/Workbench";
import { search } from "@/lib/catalog";
const Directory = lazy(() =>
  import("@/pages/Directory").then(m => ({ default: m.Directory }))
);
const Blueprints = lazy(() =>
  import("@/pages/Blueprints").then(m => ({ default: m.Blueprints }))
);
const BuildIntent = lazy(() =>
  import("@/pages/BuildIntent").then(m => ({ default: m.BuildIntent }))
);
const MyStack = lazy(() =>
  import("@/pages/MyStack").then(m => ({ default: m.MyStack }))
);
const ToolDetail = lazy(() =>
  import("@/pages/ToolDetail").then(m => ({ default: m.ToolDetail }))
);
import "./lyra.css";

function Redirect({ to }: { to: string }) {
  const [, go] = useLocation();
  useEffect(() => {
    go(
      to +
        (to.includes("?")
          ? window.location.search.replace(/^\?/, "&")
          : window.location.search),
      { replace: true }
    );
  }, [go, to]);
  return null;
}
function Shell() {
  const [path, go] = useLocation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [resolvedTheme, setTheme] = useState<"light" | "dark">(() =>
    document.documentElement.classList.contains("light") ? "light" : "dark"
  );
  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
    document.documentElement.classList.toggle(
      "light",
      resolvedTheme === "light"
    );
    try {
      localStorage.setItem("theme", resolvedTheme);
    } catch {
      /* Theme still works for this session. */
    }
  }, [resolvedTheme]);
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(value => !value);
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  function goSearch() {
    setOpen(false);
    go("/directory?q=" + encodeURIComponent(query));
  }
  return (
    <div className="lyra">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="headerInner">
          <Link className="brand" href="/">
            <Layers />
            Lyra
          </Link>
          <nav aria-label="Primary">
            {[
              ["/directory", "Discover"],
              ["/blueprints", "Blueprints"],
              ["/stack", "My Stack"],
            ].map(([href, label]) => (
              <Link
                href={href}
                key={href}
                aria-current={
                  path.startsWith(href) ||
                  (href === "/directory" &&
                    (path === "/" || path.startsWith("/tool/")))
                    ? "page"
                    : undefined
                }
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="row">
            <button
              className="icon"
              aria-label="Open catalog search"
              onClick={() => setOpen(true)}
            >
              <Search />
            </button>
            <button
              className="icon"
              aria-label="Toggle theme"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <Suspense fallback={<p role="status">Loading…</p>}>
          <Switch>
            <Route path="/directory" component={Directory} />
            <Route path="/">{() => <Redirect to="/directory" />}</Route>
            <Route path="/blueprints" component={Blueprints} />
            <Route path="/blueprints/:intent">
              {params => <BuildIntent key={params.intent} params={params} />}
            </Route>
            <Route path="/stack" component={MyStack} />
            <Route path="/tool/:id" component={ToolDetail} />
            <Route path="/build/:intent">
              {params => <Redirect to={"/blueprints/" + params.intent} />}
            </Route>
            <Route path="/guide">{() => <Redirect to="/blueprints" />}</Route>
            <Route path="/skills">
              {() => <Redirect to="/directory?type=Skills" />}
            </Route>
            <Route path="/radars">
              {() => <Redirect to="/directory?type=Repos" />}
            </Route>
            <Route path="/discover">{() => <Redirect to="/directory" />}</Route>
            <Route path="/library">{() => <Redirect to="/directory" />}</Route>
            <Route>
              <h1>Page unavailable</h1>
              <Link href="/directory">Browse Discover</Link>
            </Route>
          </Switch>
        </Suspense>
      </main>
      {open && (
        <Modal title="Search Lyra" close={() => setOpen(false)}>
          <form
            className="search"
            onSubmit={e => {
              e.preventDefault();
              goSearch();
            }}
          >
            <Search />
            <input
              autoFocus
              aria-label="Search Lyra"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            <button>See results</button>
          </form>
          {search(query)
            .slice(0, 6)
            .map(item => (
              <Link
                className="row slot"
                key={item.id}
                href={"/tool/" + item.id}
                onClick={() => setOpen(false)}
              >
                <Logo item={item} />
                {item.name}
              </Link>
            ))}
        </Modal>
      )}
      <Toaster theme={resolvedTheme} />
    </div>
  );
}
export default function App() {
  return <Shell />;
}
