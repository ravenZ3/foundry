import { auth } from "@/auth"
import React from "react"
import Link from "next/link"
import { Button } from "./button"
import Image from "next/image"

type Props = {}

const Header = async (props: Props) => {
	const session = await auth()
	console.log(session)
	return (
		<header className="sticky top-0 z-50 bg-white shadow-sm">
			<nav className="flex items-center justify-between p-5 px-10">
				<div className="flex items-center space-x-4">
					<Link href="/" className="text-2xl text-black-600">
						Foundry
					</Link>
				</div>
				<div className="flex items-center space-x-4">
					{session?.user ? (
						<div className="flex items-center space-x-3">
							{" "}
							{/* Display user info */}
							<p className="text-gray-700">
								{session.user.name || session.user.email}
							</p>
							<Image
								src={session.user.image!} 
								alt={`${
									session.user.name || "User"
								}'s profile picture`} 
								width={40} 
								height={40} 
								className="rounded-full" 
							/>
							<Link href="/api/auth/signout">
								<Button variant="outline">Sign Out</Button>
							</Link>
						</div>
					) : (
						// Use Link for navigation, Button inside Link or as standalone button
						<Link href="/api/auth/signin">
							<Button variant="outline">Sign In</Button>
						</Link>
					)}
				</div>
			</nav>
		</header>
	)
}

export default Header
