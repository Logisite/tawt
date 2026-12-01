# Proof

The numbers on the site come from one live desk run. Nothing here is illustrative.

## Run

`417431ea-9eab-4c06-a832-6bc3e1f84b5`

| Field | Value |
| --- | --- |
| Paid calls | 14 |
| Payment rows | 7 |
| Signal hashes recorded | 7 |
| Intelligence spend | $0.07 |
| Budget | $0.50 |
| Composite signal | 50 |
| Expected paper profit and loss | $665,000 |
| Profit and loss per intelligence dollar | $9,500,000 |
| Escalation | REJECT |
| Reason | counterparty clearance failed |

## Receipt hashes

```
0xddb5a62aa52dd1a56b4fecbc6ca6bcbf833eaf4eb4acb93b466d17ebfbf47a96
0x08b1216990ce79953b3d71b3a33f51f681a754605334b5c5d8efdcdc7aa043a0
0x90d31654e3261b5ad426d0537125d1ba6c3f5fbbf1668473365158b94c090a64
```

## Module state

| Module | Result |
| --- | --- |
| Route and cargo | No quote. Port queue did not return inside the run. |
| Weather and physical risk | Receipt. Rotterdam moderate, 42 km/h peak gusts. |
| Counterparty and compliance | Receipt. Meridian Metals BV not active, clearance fails. |
| Price and spread | No quote. Observed shelf price did not return inside the run. |
| Power and compute | Receipt. CAISO NP15 printed $49.51 per MWh at 17:00. |

## Verification

Every signal hash resolves at:

```
https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>
```

The in app Verify button proxies that endpoint and returns the raw response, unedited.

## Power curve

The day ahead curve on the landing page is 24 verbatim NP15 hours from run `95d51750`, bought through Telegraph. Break even hash price is $43.73. The market signal is not retyped by hand.

## Testnet

Purchases settle in testnet USDC from the faucet. Positions are paper. No order reaches a market, no cargo moves and no power is dispatched.
