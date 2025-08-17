// src/session-manager.ts - Corrected version
import { BigInt } from "@graphprotocol/graph-ts"
import {
  SessionOpened as SessionOpenedEvent,
  Charged as ChargedEvent,
  SessionClosed as SessionClosedEvent
} from "../generated/SessionManager/SessionManager"
import {
  Session,
  SessionOpened,
  SessionCharge,
  SessionClosed
} from "../generated/schema"

export function handleSessionOpened(event: SessionOpenedEvent): void {
  // Create SessionOpened entity (immutable)
  let sessionOpened = new SessionOpened(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  sessionOpened.sessionId = event.params.sessionId
  sessionOpened.owner = event.params.owner
  sessionOpened.capUsd = event.params.capUsd
  sessionOpened.expiry = event.params.expiry
  sessionOpened.blockNumber = event.block.number
  sessionOpened.blockTimestamp = event.block.timestamp
  sessionOpened.transactionHash = event.transaction.hash
  sessionOpened.save()

  // Create Session entity (mutable)
  let session = new Session(event.params.sessionId)
  session.owner = event.params.owner
  session.capUsd = event.params.capUsd
  session.spentUsd = BigInt.fromI32(0)  // ✅ This will work now
  session.expiry = event.params.expiry
  session.open = true
  session.openedAt = event.block.timestamp
  session.closedAt = BigInt.fromI32(0)  // Will be updated when closed
  session.totalTransactions = 0
  session.save()
}

export function handleCharged(event: ChargedEvent): void {
  // Create SessionCharge entity (immutable)
  let charge = new SessionCharge(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  charge.sessionId = event.params.sessionId
  charge.txHash = event.params.txHash
  charge.chainId = event.params.chainId.toI32()
  charge.quotedUsd = event.params.quotedUsd
  charge.blockNumber = event.block.number
  charge.blockTimestamp = event.block.timestamp
  charge.transactionHash = event.transaction.hash
  charge.save()

  // Update Session entity
  let session = Session.load(event.params.sessionId)
  if (session) {
    session.spentUsd = session.spentUsd.plus(event.params.quotedUsd)
    session.totalTransactions = session.totalTransactions + 1
    session.save()
  }
}

export function handleSessionClosed(event: SessionClosedEvent): void {
  // Create SessionClosed entity (immutable)
  let sessionClosed = new SessionClosed(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  sessionClosed.sessionId = event.params.sessionId
  sessionClosed.totalUsd = event.params.totalUsd
  sessionClosed.token = event.params.token
  sessionClosed.blockNumber = event.block.number
  sessionClosed.blockTimestamp = event.block.timestamp
  sessionClosed.transactionHash = event.transaction.hash
  sessionClosed.save()

  // Update Session entity
  let session = Session.load(event.params.sessionId)
  if (session) {
    session.open = false
    session.closedAt = event.block.timestamp
    session.spentUsd = event.params.totalUsd
    session.save()
  }
}
