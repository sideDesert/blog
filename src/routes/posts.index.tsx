import { posts } from "virtual:posts";
import { createFileRoute, Link } from "@tanstack/react-router";
import { scenes } from "#/components/ascii-art/workshop/scenes";
import { WalkScenery } from "#/components/eggs/DesertWalk";
import { FieldNotebook } from "#/components/eggs/FieldNotebook";
import { DesertMasthead } from "#/components/ui/DesertMasthead";
import { desertMain } from "#/components/ui/desert-layout";
import { PostCover } from "#/components/ui/PostCover";
import { pageHead } from "#/lib/pageHead";

export const Route = createFileRoute("/posts/")({
	component: Posts,
	loader: () => posts,
	head: () =>
		pageHead(
			"/posts",
			"Blog | Siddarth Saha",
			"Read Siddarth Saha’s notes on databases, systems, and learning to build software from scratch.",
		),
});

function Posts() {
	const [featured, ...more] = Route.useLoaderData();
	return (
		<main className={desertMain}>
			<DesertMasthead
				title="Blog"
				description="Notes on databases, systems, and what I’m learning."
				scene={scenes.blog.public}
				sceneOverlay={
					<>
						<FieldNotebook posts={posts} />
						<WalkScenery page="blog" />
					</>
				}
			/>
			{featured ? (
				<Link
					to="/posts/$slug"
					params={{ slug: featured.slug }}
					aria-label={`Read ${featured.title}`}
					className="group grid items-center gap-6 py-8 md:grid-cols-[1.08fr_1fr] md:gap-[5%] md:py-[clamp(3rem,6vw,6rem)]"
				>
					<div>
						<h2 className="text-[clamp(1.875rem,3.25vw,3rem)] leading-[1.1] font-semibold tracking-tight md:text-balance">
							{featured.title}
						</h2>
						{featured.summary && (
							<p className="mt-4 max-w-[38ch] leading-relaxed text-muted-foreground md:text-lg">
								{featured.summary}
							</p>
						)}
						<span className="mt-5 inline-block underline underline-offset-4 group-hover:decoration-2">
							Read the essay <span aria-hidden="true">→</span>
						</span>
					</div>
					<PostCover
						cover={featured.cover}
						coverLight={featured.coverLight}
						className="aspect-2/1 w-full object-cover"
					/>
				</Link>
			) : (
				<p className="py-8 text-muted-foreground">Writing in progress.</p>
			)}
			{more.length > 0 && (
				<ul className="divide-y divide-border border-t border-border">
					{more.map((post) => (
						<li key={post.slug}>
							<Link
								to="/posts/$slug"
								params={{ slug: post.slug }}
								className="group grid items-center gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_8rem]"
							>
								<div>
									<h2 className="text-xl font-semibold group-hover:underline">
										{post.title}
									</h2>
									{post.summary && (
										<p className="mt-2 max-w-[60ch] text-muted-foreground">
											{post.summary}
										</p>
									)}
								</div>
								<PostCover
									cover={post.cover}
									coverLight={post.coverLight}
									className="aspect-2/1 w-32 object-cover"
									loading="lazy"
								/>
							</Link>
						</li>
					))}
				</ul>
			)}
		</main>
	);
}
