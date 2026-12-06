export function isInstitutionalEmail(email) {
    return /^[^@\s]+@ucb\.edu\.bo$/i.test(email.trim())
}