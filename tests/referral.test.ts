/** «Trae a un amigo» and the addresses the launcher opens (systems/referral.ts); the server's side is in online.test.ts */
import { describe, expect, it } from 'vitest';
import { readGameLink, referralLink } from '../src/systems/referral';

describe('game links', () => {
  it('reads who brought the player, a room or a friend to invite, and nothing odd', () => {
    expect(readGameLink(new URL(referralLink('Mark_1')).search)).toEqual({ friend: 'Mark_1' });
    expect(readGameLink('?sala=abc234')).toEqual({ room: 'ABC234' });
    expect(readGameLink('?invitar=Axel')).toEqual({ invite: 'Axel' });
    expect(readGameLink('?sala=ABC234&invitar=Axel')).toEqual({ room: 'ABC234' });
    expect(readGameLink('?amigo=<b>&sala=ABC10&invitar=a')).toEqual({});
    expect(readGameLink('?code=x')).toEqual({});
  });
});
