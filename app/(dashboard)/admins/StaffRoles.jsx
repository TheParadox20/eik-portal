export const staffRoles = {
    membership_officer: 'Membership officer',
    accountant: 'Accountant',
    registrer: 'Registrar',
    council: 'Council',
    super_admin: 'Super admin',
}

export default function StaffRoles({roles, setRoles}) {
    return <fieldset>
        <legend className="font-semibold mb-2">Staff roles</legend>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
            {Object.entries(staffRoles).map(([role,label]) => <label key={role} className="flex gap-2 items-center">
                <input type="checkbox" checked={roles.includes(role)}
                    onChange={e => setRoles(e.target.checked ? [...roles,role] : roles.filter(name => name !== role))} />
                {label}
            </label>)}
        </div>
        {roles.includes('council') && <p className="mt-2 text-sm text-slate-600">
            Council can view and download records, and give the last approval for new members and renewals. Two council members must approve each request after the registrar. Other assigned roles keep their permissions.
        </p>}
    </fieldset>
}
