import { EyeMark } from "@/components/BrandMark";

export function WalletPanelNote() {
  return (
    <div className="panel note-panel">
      <EyeMark size={36} />
      <div>
        <p className="note-title">who can write</p>
        <p className="status">
          only the contract owner can register entries. reads for entry count and isRegistered work without a wallet.
        </p>
      </div>
    </div>
  );
}
