'use client';
import { ArrowLeft, ChevronDown, ChevronUp, Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react"
import type { WalletType } from "@/app/types"
import { useState } from "react"
import bip39 from 'bip39'
import { derivePath } from "ed25519-hd-key"
import nacl from "tweetnacl"
import bs58 from 'bs58'
import { ethers } from 'ethers'


interface WalletManagerProps {
    walletType: WalletType,
    handleBack: () => void,
    walletTypeCode: '501' | '60'
}
interface WalletDef {
    id: number,
    publicKey: string,
    privateKey: string,
    derivationPath: string
}

export function WalletManager({ walletType, handleBack, walletTypeCode }: WalletManagerProps) {

    const [wallets, setWallets] = useState<WalletDef[]>([]);
    const [seedPhrase, setSeedPhrase] = useState<string>("");
    const [generatedSeedPhrase, setGeneratedSeedPhrase] = useState<string[]>([]);
    const [seedBuffer, setSeedBuffer] = useState<Buffer>();
    const [accountIndex, setAccountIndex] = useState(0);
    const [copiedText, setCopiedText] = useState('');
    const [walletId, setWalletId] = useState<number>(0);
    const [showSeedInput, setShowSeedInput] = useState<boolean>(false);
    const [isSeedDropdownOpen, setIsSeedDropdownOpen] = useState<boolean>(false);
    const [visiblePrivateKeys, setVisiblePrivateKeys] = useState<Set<string>>(new Set());

    const walletColor = walletType === 'solana' ? 'purple' : 'blue';

    function clearAllWallets() {
        setWallets([]);
    }

    function handleImportSeedPhrase() {
        const seedWords = seedPhrase.split(" ");
        const seedPhraseBuffer = bip39.mnemonicToSeedSync(seedPhrase);
        const currentPath = `m/44'/${walletTypeCode}'/0'/${accountIndex}'`

        setGeneratedSeedPhrase(seedWords);
        setSeedBuffer(seedPhraseBuffer);
        setAccountIndex((accountIndex) => accountIndex + 1);

        if (walletType === 'ethereum') {
            generateEthereumWallet(seedPhraseBuffer, currentPath);
        } else {
            generateSolanaWallet(seedPhraseBuffer, currentPath);
        }
    }

    function handleGenerateWallet() {

        const newPhrase = bip39.generateMnemonic();
        const seedWords = newPhrase.split(" ");
        const seedPhraseBuffer = bip39.mnemonicToSeedSync(newPhrase);
        const currentPath = `m/44'/${walletTypeCode}'/0'/${accountIndex}'`

        setSeedPhrase(newPhrase);
        setGeneratedSeedPhrase(seedWords);
        setSeedBuffer(seedPhraseBuffer);
        setAccountIndex((accountIndex) => accountIndex + 1);

        if (walletType === 'ethereum') {
            generateEthereumWallet(seedPhraseBuffer, currentPath);
        } else {
            generateSolanaWallet(seedPhraseBuffer, currentPath);
        }
    }

    function handleAddWallet() {
        const newIndex = accountIndex;
        setAccountIndex(i => i + 1);
        const currentPath = `m/44'/${walletTypeCode}'/0'/${newIndex}'`;
        if (walletType === 'ethereum') {
            generateEthereumWallet(seedBuffer as Buffer, currentPath);
        } else {
            generateSolanaWallet(seedBuffer as Buffer, currentPath);
        }
    }

    function generateEthereumWallet(seedBuffer: Buffer, currentPath: string) {
        const { key: derivedSeed } = derivePath(currentPath, seedBuffer.toString('hex'));
        
        const privateKeyEncoded = Buffer.from(derivedSeed).toString('hex');
        const wallet = new ethers.Wallet(privateKeyEncoded);

        const publicKeyEncoded = wallet.address;

        setWallets(w => [...w, {id: walletId, publicKey: publicKeyEncoded, privateKey: privateKeyEncoded, derivationPath: currentPath}])
        setWalletId(walletId => walletId + 1);
        

    }

    function generateSolanaWallet(newPhraseBuffer: Buffer, currentPath: string) {
        const { key: derivedSeed } = derivePath(currentPath, newPhraseBuffer?.toString('hex') + "");
        const keyPair = nacl.sign.keyPair.fromSeed(derivedSeed);

        const publicKeyEncoded = bs58.encode(keyPair.publicKey);
        const privateKeyEncoded = bs58.encode(keyPair.secretKey);

        setWallets(w => [...w, { id: walletId, publicKey: publicKeyEncoded, privateKey: privateKeyEncoded, derivationPath: currentPath }])
        setWalletId(walletId => walletId + 1);
    }

    function handleCopy(seedPhrase: string) {
        navigator.clipboard.writeText(seedPhrase);
        setCopiedText('seed');
        setTimeout(() => (
            setCopiedText('')
        ), 2000)
    }

    function deleteWallet(index: number) {
        setWallets(w => w.filter(x => x.id !== index));
    }

    function togglePrivateKeyVisibility(index: string) {
        const newSet = new Set(visiblePrivateKeys);

        if (newSet.has(index)) {
            newSet.delete(index);
        } else {
            newSet.add(index);
        }

        setVisiblePrivateKeys(newSet);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <button
                        onClick={handleBack}
                        className="inline-flex items-center text-slate-400 hover:text-white transition-colors mb-6"
                    >
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Back to Selection
                    </button>

                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-white mb-2">
                                {walletType === 'solana' ? 'Solana' : 'Ethereum'} Wallet
                            </h1>
                            <p className="text-slate-400">
                                Manage your {walletType} wallets securely
                            </p>
                        </div>
                        {wallets.length > 0 && (
                            <button
                                onClick={clearAllWallets}
                                className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors border border-red-500/30 hover:border-red-500/50"
                            >
                                Clear All Wallets
                            </button>
                        )}
                    </div>
                </div>

                {generatedSeedPhrase.length === 0 && (
                    <div className="bg-slate-800 rounded-2xl p-8 mb-6 border border-slate-700">
                        <h2 className="text-xl font-semibold text-white mb-4">Get Started</h2>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={handleGenerateWallet}
                                className={`flex-1 px-6 py-4 bg-gradient-to-r ${walletColor === 'purple'
                                        ? 'from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
                                        : 'from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
                                    } text-white rounded-xl font-medium transition-all hover:shadow-lg`}
                            >
                                Generate New Wallet
                            </button>
                            <button
                                onClick={() => setShowSeedInput(!showSeedInput)}
                                className="flex-1 px-6 py-4 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-medium transition-colors border border-slate-600"
                            >
                                Import Seed Phrase
                            </button>
                        </div>

                        {showSeedInput && (
                            <div className="mt-6 space-y-4">
                                <textarea
                                    value={seedPhrase}
                                    onChange={(e) => setSeedPhrase(e.target.value)}
                                    placeholder="Enter your seed phrase (space-separated words)"
                                    className="w-full px-4 py-3 bg-slate-900 text-white rounded-xl border border-slate-600 focus:border-blue-500 focus:outline-none resize-none"
                                    rows={3}
                                />
                                <button
                                    onClick={handleImportSeedPhrase}
                                    className="w-full px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
                                >
                                    Import Wallet
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {generatedSeedPhrase.length > 0 && (
                    <>
                        <div className="bg-slate-800 rounded-2xl border border-slate-700 mb-6 overflow-hidden">
                            <button
                                onClick={() => setIsSeedDropdownOpen(!isSeedDropdownOpen)}
                                className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-750 transition-colors"
                            >
                                <div className="flex items-center space-x-3">
                                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${walletColor === 'purple'
                                            ? 'from-purple-500 to-pink-500'
                                            : 'from-blue-500 to-cyan-500'
                                        } flex items-center justify-center`}>
                                        <span className="text-white font-bold">🔑</span>
                                    </div>
                                    <div className="text-left">
                                        <h3 className="text-lg font-semibold text-white">Secret Recovery Phrase</h3>
                                        <p className="text-sm text-slate-400">Keep this safe and never share it</p>
                                    </div>
                                </div>
                                {isSeedDropdownOpen ? (
                                    <ChevronUp className="w-5 h-5 text-slate-400" />
                                ) : (
                                    <ChevronDown className="w-5 h-5 text-slate-400" />
                                )}
                            </button>

                            {isSeedDropdownOpen && (
                                <div className="px-6 pb-6 border-t border-slate-700">
                                    <div className="mt-4 bg-slate-900 rounded-xl p-6 border border-slate-700">
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4">
                                            {generatedSeedPhrase.map((word, index) => (
                                                <div
                                                    key={index}
                                                    className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-600"
                                                >
                                                    <span className="text-slate-500 text-xs mr-2">{index + 1}.</span>
                                                    <span className="text-white font-medium">{word}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <button
                                            onClick={() => handleCopy(seedPhrase)}
                                            className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors flex items-center justify-center space-x-2"
                                        >
                                            <Copy className="w-4 h-4" />
                                            <span>{copiedText === 'seed' ? 'Copied!' : 'Copy to Clipboard'}</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-2xl font-bold text-white">Your Wallets</h2>
                            <button
                                onClick={handleAddWallet}
                                className={`px-4 py-2 bg-gradient-to-r ${walletColor === 'purple'
                                        ? 'from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
                                        : 'from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
                                    } text-white rounded-lg transition-all hover:shadow-lg flex items-center space-x-2`}
                            >
                                <Plus className="w-4 h-4" />
                                <span>Add Wallet</span>
                            </button>
                        </div>

                        <div className="space-y-4">
                            {wallets.map((wallets, index) => (
                                <div
                                    key={wallets.id}
                                    className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-slate-600 transition-colors"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <h3 className="text-lg font-semibold text-white">
                                            Wallet {index + 1}
                                        </h3>
                                        <button
                                            onClick={() => deleteWallet(wallets.id)}
                                            className="p-2 hover:bg-red-500/10 rounded-lg transition-colors group"
                                            title="Delete wallet"
                                        >
                                            <Trash2 className="w-4 h-4 text-slate-400 group-hover:text-red-400" />
                                        </button>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-sm text-slate-400 mb-2 block">Public Key</label>
                                            <div className="flex items-center space-x-2 bg-slate-900 rounded-lg p-3 border border-slate-700">
                                                <code className="flex-1 text-sm text-white font-mono overflow-x-auto">
                                                    {wallets.publicKey}
                                                </code>
                                                <button
                                                    onClick={() => handleCopy(wallets.publicKey)}
                                                    className="p-2 hover:bg-slate-700 rounded transition-colors shrink-0"
                                                >
                                                    <Copy className="w-4 h-4 text-slate-400" />
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-sm text-slate-400 mb-2 block">Private Key</label>
                                            <div className="flex items-center space-x-2 bg-slate-900 rounded-lg p-3 border border-slate-700">
                                                <code className="flex-1 text-sm text-white font-mono overflow-x-auto">
                                                    {visiblePrivateKeys.has(wallets.id.toString())
                                                        ? wallets.privateKey
                                                        : '•'.repeat(64)}
                                                </code>
                                                <button
                                                    onClick={() => togglePrivateKeyVisibility(wallets.id.toString())}
                                                    className="p-2 hover:bg-slate-700 rounded transition-colors shrink-0"
                                                >
                                                    {visiblePrivateKeys.has(wallets.id.toString()) ? (
                                                        <EyeOff className="w-4 h-4 text-slate-400" />
                                                    ) : (
                                                        <Eye className="w-4 h-4 text-slate-400" />
                                                    )}
                                                </button>
                                                <button
                                                    onClick={() => handleCopy(wallets.privateKey)}
                                                    className="p-2 hover:bg-slate-700 rounded transition-colors shrink-0"
                                                >
                                                    <Copy className="w-4 h-4 text-slate-400" />
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-sm text-slate-400 mb-2 block">Derivation Path</label>
                                            <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                                                <code className="text-sm text-slate-300 font-mono">{wallets.derivationPath}</code>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {wallets.length === 0 && (
                                <div className="text-center py-12 bg-slate-800 rounded-xl border border-slate-700">
                                    <p className="text-slate-400">No wallets yet. Click "Add Wallet" to create one.</p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}