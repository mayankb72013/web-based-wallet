'use client';
import { Shield, Wallet } from 'lucide-react'
import type { WalletType } from '@/app/types'

interface LandingPageProps {
    setSelectWallet: (type: WalletType | null)=>void
}

export function LandingPage({ setSelectWallet }: LandingPageProps) {
    return (
        <>
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
                <div className="max-w-4xl w-full">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500 rounded-2xl mb-6">
                            <Shield className="w-9 h-9 text-white" />
                        </div>
                        <h1 className="text-5xl font-bold text-white mb-4">
                            Web3 Wallet Manager
                        </h1>
                        <p className="text-slate-400 text-lg">
                            Securely manage your blockchain wallets
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <button
                            onClick={() => setSelectWallet('solana')}
                            className="group relative bg-slate-800 hover:bg-slate-700 rounded-2xl p-8 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 border border-slate-700 hover:border-purple-500/50"
                        >
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center transform group-hover:rotate-6 transition-transform">
                                    <Wallet className="w-10 h-10 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-white mb-2">
                                        Solana Wallet
                                    </h2>
                                    <p className="text-slate-400">
                                        High-performance blockchain for fast transactions
                                    </p>
                                </div>
                                <div className="pt-4">
                                    <span className="text-sm text-purple-400 group-hover:text-purple-300 font-medium">
                                        Get Started →
                                    </span>
                                </div>
                            </div>
                        </button>

                        <button
                            onClick={() => setSelectWallet('ethereum')}
                            className="group relative bg-slate-800 hover:bg-slate-700 rounded-2xl p-8 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20 border border-slate-700 hover:border-blue-500/50"
                        >
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center transform group-hover:rotate-6 transition-transform">
                                    <Wallet className="w-10 h-10 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-white mb-2">
                                        Ethereum Wallet
                                    </h2>
                                    <p className="text-slate-400">
                                        Leading platform for smart contracts and dApps
                                    </p>
                                </div>
                                <div className="pt-4">
                                    <span className="text-sm text-blue-400 group-hover:text-blue-300 font-medium">
                                        Get Started →
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>

                    <div className="mt-12 text-center">
                        <p className="text-slate-500 text-sm">
                            Your keys, your crypto. Always keep your seed phrase secure.
                        </p>
                    </div>
                </div>
            </div>
        </>
    )
}