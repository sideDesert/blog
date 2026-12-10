export function PostCover({
	cover,
	coverLight,
	className,
	loading,
}: {
	cover?: string;
	coverLight?: string;
	className: string;
	loading?: "lazy";
}) {
	if (!coverLight && !cover) return null;
	return (
		<span className={`post-cover relative block ${className}`}>
			<img
				alt=""
				className={`size-full object-cover ${coverLight && cover ? "dark:hidden" : ""}`}
				loading={loading}
				src={coverLight || cover}
			/>
			{coverLight && cover && (
				<img
					alt=""
					className="hidden size-full object-cover dark:block"
					loading={loading}
					src={cover}
				/>
			)}
		</span>
	);
}
