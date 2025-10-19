'use client';
import { useState } from "react";
import type { WalletType } from "./types";
import { LandingPage } from "@/components/landingPage";
import { WalletManager } from "@/components/walletManager";

function App() {

  const [ selectWallet, setSelectWallet ] = useState<WalletType | null>(null);

  function handleBack() {
    setSelectWallet(null);
  }

    return (
      <>
         {(selectWallet === null)? <LandingPage setSelectWallet={setSelectWallet}/> : <WalletManager walletType={selectWallet} handleBack={handleBack} walletTypeCode={(selectWallet === 'solana'?'501':'60')}/>}
      </>
    )

}

export default App;