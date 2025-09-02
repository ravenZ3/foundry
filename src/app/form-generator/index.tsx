"use client"
import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
	DialogFooter,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import React, { useEffect, useState, useActionState } from "react" // <-- Import useActionState from 'react'
import { generateForm } from "../actions/generateForm"
import { useFormStatus } from 'react-dom' 


type Props = {}

const initalState: {
	message: string;
	survey?: any;
} = {
	message: "",
    survey: undefined,
}

export function SubmitButton(){
	// This hook gets its status from the parent form action
	const { pending } = useFormStatus();
	return(
		<Button type="submit" disabled={pending}>
			{pending ? "Generating. . ." : "Generate Form"}
		</Button>
	)
}

const FormGenerator = (props: Props) => {
	const [open, setOpen] = useState(false)
	// This uses the new useActionState hook from React core
	const [state, formAction] = useActionState(generateForm, initalState);
	
	useEffect(()=>{
		if(state.message === "Survey generated successfully!"){ 
			setOpen(false);
		}
		console.log(state)
	}, [state])
	
	const onFormCreate = () => {
		setOpen(true)
	}
	
	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button onClick={onFormCreate}>Create Form</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Create New Form</DialogTitle>
					<DialogDescription>
						Describe the form you want to create, and AI will generate it for you.
					</DialogDescription>
				</DialogHeader>
				<form action={formAction}>
					<div className="grid gap-4 py-4">
						<Textarea
							id="description"
							name="description"
							required
							placeholder="Share what your form is about, who is it for, and what information you would like to collect. And AI will do the magic."
						/>
					</div>
					{state.message && state.message !== "Survey generated successfully!" && (
						<p className="text-red-500 text-sm mt-2">{state.message}</p>
					)}
					{state.survey && state.survey.length > 0 && (
						<div className="mt-4 p-2 border rounded bg-gray-50 max-h-40 overflow-auto">
							<h3 className="font-semibold">Generated Survey Structure:</h3>
							<pre className="text-xs">{JSON.stringify(state.survey, null, 2)}</pre>
						</div>
					)}
				<DialogFooter>
					<SubmitButton />
					<Button variant="link" type="button">Create Manually</Button>
				</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}

export default FormGenerator