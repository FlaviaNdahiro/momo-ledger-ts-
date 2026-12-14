
# SUSPECTS.md

## Potential Risks Identified Before TypeScript Migration

The following risks were identified while reviewing the reconstructed JavaScript MoMo Ledger starter application.

| # | Suspected risk | Possible impact |
|---|---|---|
| 1 | CLI transaction amounts are strings | Incorrect arithmetic and totals |
| 2 | Transaction dates are not validated | Invalid sorting and monthly summaries |
| 3 | Transaction properties are not consistently validated | Missing or incorrect transaction data |
| 4 | Loose JavaScript type handling | Unexpected runtime behavior |
| 5 | Unsupported transaction types may enter the ledger | Incorrect calculations |
| 6 | JSON data is parsed without structural validation | Invalid ledger data can crash the application |
| 7 | Negative or zero amounts are not rejected | Incorrect balances and fees |
| 8 | Transaction IDs use Date.now() | Possible duplicate IDs |
| 9 | Transaction fees can be overwritten by input properties | Incorrect fee records |
| 10 | Summary calculations assume numeric amounts | String concatenation instead of addition |

## Migration Objective

The goal of this workshop is to migrate the JavaScript application to TypeScript using:

- Strict type checking.
- Explicit transaction and ledger types.
- Discriminated unions for transaction types.
- Runtime validation of external JSON data.
- Safe handling of unknown errors.
- Improved validation of CLI input.

These are preliminary findings from reviewing the reconstructed starter implementation. They will be verified and addressed during migration.
