import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useId, useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@zhiye/ui/components/alert-dialog";
import { Input } from "@zhiye/ui/components/input";
import { toast } from "@zhiye/ui/components/toast";
import { SettingsSection } from "../section";
import { ListRow } from "@/components/calm/list-row";
import { clearAccountData } from "@/libs/auth/clear-account-data";
import { authClient } from "@/libs/auth/client";
import { getReadableErrorMessage } from "@/libs/error-message";
import { client } from "@/libs/orpc/client";

const CONFIRMATION = "delete";

type DataSectionProps = { openDeletion?: boolean };

export function DataSection({ openDeletion = false }: DataSectionProps) {
	const [deleting, setDeleting] = useState(openDeletion);

	return (
		<SettingsSection title={<Trans>Your data</Trans>}>
			<ListRow
				render={<button type="button" />}
				variant="danger"
				caret
				title={<Trans>Delete account</Trans>}
				subtitle={<Trans>Removes your documents, applications and Knowledge. This can't be undone.</Trans>}
				wrap
				onClick={() => setDeleting(true)}
			/>
			<DeleteAccountDialog open={deleting} onOpenChange={setDeleting} />
		</SettingsSection>
	);
}

type DeleteAccountDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

/** The one confirmation in Settings that asks you to type: it names what goes, and can't be undone. */
function DeleteAccountDialog({ open, onOpenChange }: DeleteAccountDialogProps) {
	const id = useId();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const [typed, setTyped] = useState("");

	const remove = useMutation({
		mutationFn: () => client.auth.deleteAccount(),
		onSuccess: async () => {
			await authClient.signOut();
			clearAccountData(queryClient);
			toast.add({ description: t`Your account was deleted.` });
			void navigate({ to: "/" });
		},
		onError: (error) =>
			toast.add({
				type: "error",
				description: getReadableErrorMessage(error, t`Couldn't delete your account. Try again.`),
			}),
	});

	return (
		<AlertDialog
			open={open}
			onOpenChange={onOpenChange}
			// The typed confirmation clears once the dialog has faded out.
			onOpenChangeComplete={(next) => !next && setTyped("")}
		>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>
						<Trans>Delete your account?</Trans>
					</AlertDialogTitle>
					<AlertDialogDescription>
						<Trans>All your documents, applications and public links are deleted for good. This can't be undone.</Trans>
					</AlertDialogDescription>
				</AlertDialogHeader>
				<div className="grid gap-1.5">
					<label htmlFor={id} className="text-[13px]/[18px] font-medium">
						<Trans>
							Type <b className="font-mono font-medium">{CONFIRMATION}</b> to confirm
						</Trans>
					</label>
					<Input id={id} value={typed} autoComplete="off" onChange={(event) => setTyped(event.target.value)} />
				</div>
				<AlertDialogFooter>
					<AlertDialogCancel variant="ghost">
						<Trans>Keep account</Trans>
					</AlertDialogCancel>
					<AlertDialogAction
						variant="danger"
						disabled={typed.trim().toLowerCase() !== CONFIRMATION}
						loading={remove.isPending}
						onClick={() => remove.mutate()}
					>
						<Trans>Delete account</Trans>
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
