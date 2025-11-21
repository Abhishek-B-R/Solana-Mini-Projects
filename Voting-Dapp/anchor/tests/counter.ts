import { BankrunProvider, startAnchor } from "anchor-bankrun";
import { Keypair, PublicKey } from "@solana/web3.js";
import * as anchor from '@coral-xyz/anchor'
import { Program } from '@coral-xyz/anchor'
import { Counter as Voting } from '../target/types/counter'
import IDL from '../target/idl/counter.json'
import { expect } from "chai";

const votingAddress = new PublicKey("ErUmRKZDKeYyYcHH6EcbV4bUA35Z7MvsMc8Xi9h2AzM5");

describe('Voting', () => {
  let context;
  let provider;
  let votingProgram;

  before(async () => {
    context = await startAnchor ("", [{
      name:"Voting",
      programId: votingAddress
    }], []); 
    provider = new BankrunProvider(context);

    votingProgram = new Program<Voting>(
      IDL,
      provider,
    );
  })

  it('Initialize Poll', async () => {
      await votingProgram.methods.initializePoll(
         new anchor.BN(1),
         "What is your favorite type of peanut butter?",
         new anchor.BN(0),
         new anchor.BN(1863649828),
      ).rpc();

      const [pollAddress] = PublicKey.findProgramAddressSync(
        [new anchor.BN(1).toArrayLike(Buffer, 'le',8)],
        votingAddress,
      )

      const poll = await votingProgram.account.poll.fetch(pollAddress);
      console.log("Poll address: ",poll);

      expect(poll.pollId.toNumber()).equal(1);
      expect(poll.description).equals("What is your favorite type of peanut butter?");
      expect(poll.pollStart.toNumber()).lessThan(poll.pollEnd.toNumber());
  })

  it('Initialize Candidate', async () => {
    await votingProgram.methods.initializeCandidate(
      "Smooth",
      new anchor.BN(1),
    ).rpc();
    await votingProgram.methods.initializeCandidate(
      "Crunchy",
      new anchor.BN(1),
    ).rpc();

    const [crunchyAddress] = PublicKey.findProgramAddressSync(
      [new anchor.BN(1).toArrayLike(Buffer,'le',8 ),Buffer.from("Crunchy")],
      votingAddress,
    )
    const crunchyCandidate = await votingProgram.account.candidate.fetch(crunchyAddress);
    console.log(crunchyCandidate);
    expect(crunchyCandidate.candidateVote.toNumber()).equals(0);

    const [smoothAddress] = PublicKey.findProgramAddressSync(
      [new anchor.BN(1).toArrayLike(Buffer,'le',8 ),Buffer.from("Smooth")],
      votingAddress,
    )
    const smoothCandidate = await votingProgram.account.candidate.fetch(smoothAddress);
    console.log(smoothCandidate);
  })

  it('Vote', async () => {
    await votingProgram.methods.vote("Smooth",new anchor.BN(1)).rpc();

    const [smoothAddress] = PublicKey.findProgramAddressSync(
      [new anchor.BN(1).toArrayLike(Buffer, 'le',8),Buffer.from("Smooth")],
      votingAddress
    )
    const smoothCandidate = await votingProgram.account.candidate.fetch(smoothAddress);
    console.log(smoothCandidate);
    expect(smoothCandidate.candidateVote.toNumber()).equals(1);
  })
}) 