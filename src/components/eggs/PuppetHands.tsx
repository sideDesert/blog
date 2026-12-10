import { useId } from "react";
import coyote from "#/assets/puppets/coyote.webp";
import rabbit from "#/assets/puppets/rabbit.webp";

export function RabbitHand({ ducking }: { ducking: boolean }) {
	const id = useId();
	return (
		<g className={ducking ? "puppet-rabbit ducking" : "puppet-rabbit"}>
			<svg
				aria-hidden="true"
				x="404"
				y="322"
				width="78"
				height="74"
				viewBox="0 0 260 226"
				preserveAspectRatio="none"
				overflow="visible"
			>
				<defs>
					<image id={id} href={rabbit} width="260" height="226" />
					<clipPath id={`${id}-palm`}>
						<path d="M0 84H260v142H0Z" />
					</clipPath>
					<clipPath id={`${id}-index`}>
						<path d="M137 0h40v73l4 17h-23Z" />
					</clipPath>
					<clipPath id={`${id}-middle`}>
						<path d="M177 0h30l-10 91-20-2-1-14Z" />
					</clipPath>
				</defs>
				<g className="rabbit-wrist">
					<use href={`#${id}`} clipPath={`url(#${id}-palm)`} />
					<g className="rabbit-index">
						<use href={`#${id}`} clipPath={`url(#${id}-index)`} />
					</g>
					<g className="rabbit-middle">
						<use href={`#${id}`} clipPath={`url(#${id}-middle)`} />
					</g>
				</g>
			</svg>
		</g>
	);
}

export function CoyoteHands() {
	const id = useId();
	return (
		<g className="puppet-coyote">
			<svg
				aria-hidden="true"
				x="468"
				y="327"
				width="73"
				height="69"
				viewBox="0 0 300 235"
				preserveAspectRatio="none"
				overflow="visible"
			>
				<defs>
					<image id={id} href={coyote} width="300" height="235" />
					<clipPath id={`${id}-head`}>
						<path d="M0 0h300v235H0v-66h108q18-12 16-28l-22-15-21 3H0Z" />
					</clipPath>
					<clipPath id={`${id}-thumb`}>
						<path d="m0 131 80-2 25-10 36 17 1 19-28 18H0Z" />
					</clipPath>
				</defs>
				<g className="coyote-wrist">
					<g className="coyote-thumb">
						<use href={`#${id}`} clipPath={`url(#${id}-thumb)`} />
					</g>
					<use href={`#${id}`} clipPath={`url(#${id}-head)`} />
				</g>
			</svg>
		</g>
	);
}
