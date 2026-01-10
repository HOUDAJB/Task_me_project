import React, { useState } from 'react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (reason: string) => void;
}

const RefusalModal: React.FC<Props> = ({ isOpen, onClose, onSubmit }) => {
    const [reason, setReason] = useState('');

    if (!isOpen) return null;

    const handleSubmit = () => {
        if (!reason.trim()) {
            alert("Le motif est obligatoire.");
            return;
        }
        onSubmit(reason);
        setReason('');
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center',
            zIndex: 1000
        }}>
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', minWidth: '300px' }}>
                <h3>Motif du refus</h3>
                <p>Veuillez indiquer la raison du refus :</p>
                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={4}
                    style={{ width: '100%', marginBottom: '10px' }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={onClose} style={{ padding: '5px 10px' }}>Annuler</button>
                    <button
                        onClick={handleSubmit}
                        style={{ padding: '5px 10px', backgroundColor: '#f44336', color: 'white', border: 'none' }}
                    >
                        Confirmer le refus
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RefusalModal;
