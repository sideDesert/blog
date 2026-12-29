import { Link } from "@tanstack/react-router";
import { useRef, useSyncExternalStore } from "react";
import type { Post } from "#/content/post";
import "./field-notes.css";

const storageKey = "sideDesert.foldedPage";
const changeEvent = "desert:folded-page";
const fieldNote = "#pencil-exercise";
let temporaryMark: string | null | undefined;

function readMark() {
	if (temporaryMark !== undefined) return temporaryMark;
	try {
		return localStorage.getItem(storageKey);
	} catch {
		return null;
	}
}

function subscribe(listener: () => void) {
	window.addEventListener(changeEvent, listener);
	window.addEventListener("storage", listener);
	return () => {
		window.removeEventListener(changeEvent, listener);
		window.removeEventListener("storage", listener);
	};
}

function useMark() {
	return useSyncExternalStore(subscribe, readMark, () => null);
}

function PageCorner({ folded }: { folded: boolean }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			className="size-full"
		>
			<path
				d={folded ? "M3 21 21 3v18Z" : "M3 21h18V3"}
				stroke="currentColor"
				strokeWidth="1.25"
			/>
			{folded && (
				<path d="m13 19 6-6m-2 6 2-2" stroke="currentColor" opacity=".45" />
			)}
		</svg>
	);
}

export function EssayFold({ slug }: { slug: string }) {
	const folded = useMark() === slug;
	const label = folded ? "Unfold this page" : "Fold this page";
	return (
		<button
			type="button"
			className="ml-auto block size-9 cursor-pointer p-1.5 text-muted-foreground hover:text-foreground"
			title={label}
			aria-label={label}
			aria-pressed={folded}
			onClick={() => {
				const next = folded ? null : slug;
				try {
					if (next === null) localStorage.removeItem(storageKey);
					else localStorage.setItem(storageKey, next);
					temporaryMark = undefined;
				} catch {
					temporaryMark = next;
				}
				window.dispatchEvent(new Event(changeEvent));
			}}
		>
			<PageCorner folded={folded} />
		</button>
	);
}

export function FieldNotebook({
	posts,
}: {
	posts: readonly Pick<Post, "slug" | "title" | "cutOpening">[];
}) {
	const featured = posts[0];
	const noteSlug = featured?.cutOpening ? featured.slug : fieldNote;
	const mark = useMark();
	const savedPost = posts.find((post) => post.slug === mark);
	const folded = Boolean(savedPost) || mark === noteSlug;
	const dialog = useRef<HTMLDialogElement>(null);
	const title = useRef<HTMLHeadingElement>(null);
	return (
		<>
			<button
				type="button"
				aria-label={
					folded ? "Open the folded field notebook" : "Open the field notebook"
				}
				aria-haspopup="dialog"
				className="field-notebook-trigger absolute left-[63.7%] top-[70.5%] h-[20%] w-[22.7%] cursor-pointer"
				onClick={(event) => {
					dialog.current?.showModal();
					if (event.detail > 0) title.current?.focus({ preventScroll: true });
				}}
			>
				<svg
					viewBox="0 0 227 105"
					preserveAspectRatio="none"
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 size-full overflow-visible"
				>
					<path
						className="notebook-focus"
						fill="none"
						stroke="currentColor"
						strokeWidth="3"
						strokeDasharray="4 6"
						d="m-4 77 63-76q51-9 87 8 42-5 82 9l-32 80q-52-16-89-12Q52 71-4 77Z"
					/>
					<g className="field-notebook-corner" data-folded={folded}>
						<path
							d="m200 20 19 3-9 13q2-10-10-16Z"
							fill="currentColor"
							opacity=".18"
						/>
						<path
							d="M201 20q5 4 8 13l9-10q-7 2-17-3Z"
							fill="var(--background)"
							opacity=".46"
						/>
						<path
							d="M201 20q6 4 8 13l8-10m-8 10 4-8"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.3"
							opacity=".6"
						/>
					</g>
				</svg>
			</button>
			{/* biome-ignore lint/a11y/useKeyWithClickEvents: Native modal dialogs already handle Escape. */}
			<dialog
				ref={dialog}
				aria-label="Field notebook"
				className="field-notebook-dialog"
				onClick={(event) => {
					if (event.target === event.currentTarget) event.currentTarget.close();
				}}
			>
				<div className="aged-paper field-note-paper">
					<form method="dialog">
						<button
							type="submit"
							aria-label="Close notebook"
							className="field-note-close"
						>
							<svg aria-hidden="true" viewBox="0 0 20 20">
								<path
									d="M3 4q5 4 13 11M15 3 4 16"
									fill="none"
									stroke="currentColor"
									strokeLinecap="round"
									strokeWidth="1.6"
								/>
							</svg>
						</button>
					</form>
					<h2
						className="field-note-title outline-none"
						tabIndex={-1}
						ref={title}
					>
						{featured?.cutOpening ? featured.title : "Database pages"}
					</h2>
					<p className="field-note-caption">
						{featured?.cutOpening ? "Discarded opening" : "Pencil exercise"}
					</p>
					<p className="field-note-hand">
						{featured?.cutOpening ? (
							<del>{featured.cutOpening}</del>
						) : (
							<>
								A row lives on page 42. That page is missing from the buffer
								pool. Fetch <del>just the row</del> <ins>page 42</ins> from
								disk.
							</>
						)}
					</p>
					{savedPost && (
						<Link
							to="/posts/$slug"
							params={{ slug: savedPost.slug }}
							className="mt-5 block text-xs underline"
						>
							Folded page · {savedPost.title}
						</Link>
					)}
					<EssayFold slug={noteSlug} />
				</div>
			</dialog>
		</>
	);
}
