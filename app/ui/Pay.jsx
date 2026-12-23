import { useEffect, useState } from 'react';
// import { useFlutterwave, closePaymentModal } from 'flutterwave-react-v3';
import Processing from '@/app/ui/Processing';
import PaymentInfo from '@/app/ui/PaymentInfo'
import Overlay from '@/app/ui/overlay';
import { load } from '@/app/lib/storage';
import Input from '@/app/ui/Input';

export function FlutterWave({tite, description, amount, email, phone, name}){
    const config = {
        public_key: process.env.NEXT_PUBLIC_FLUTTER_PUBLIC,
        tx_ref: Date.now(),
        amount: amount,
        currency: 'KES',
        payment_options: 'card,mpesa',
        customer: {
            email: email,
            phone_number: phone,
            name: name,
        },
        customizations: {
            title: tite,
            description: description,
            logo: '/transparent-logo.svg',
        },
    };
    // const handleFlutterPayment = useFlutterwave(config);

    return(
        <div>
            {/* <button
                className='font-semibold leading-6 text-white bg-secondary w-fit text-center mr-4 py-2 px-6 rounded-md md:text-xl'
                onClick={e => {
                    handleFlutterPayment({
                        callback: (response) => {
                            console.log(response);
                            closePaymentModal() // this will close the modal programmatically
                        },
                        onClose: () => {
                            alert('Payment closed');
                        },
                    });
                }}
            >
                Pay
            </button> */}
        </div>
    )
}

export default function Pay({title, description, amount, email, phone, name, renewalYear, category, includesRegistration}){
    let [paymentMethod, setPaymentMethod] = useState('mpesa');
    let [overlay, setOverlay] = useState('')
    let [callback, setCallback] = useState(null)
    let [inputPhone, setInputPhone] = useState(phone)
    let [inputEmail, setInputEmail] = useState(email)
    let [inputName, setInputName] = useState(name)

    useEffect(()=>{
        setInputPhone(phone);
        setInputEmail(email);
    },[phone,email])

    const [busy, setBusy] = useState('');
    const [error, setError] = useState('');
    const renewalPath = `/membership/renewal/${renewalYear}`;

    async function request(action) {
        if (busy) return;
        setBusy(action);
        setError('');
        const invoice = action === 'invoice';
        const path = invoice ? `${renewalPath}/invoice` : renewalYear ? `${renewalPath}/pay` : '/pay/mpesa';
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${load('token')}`,
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: invoice ? undefined : JSON.stringify({
                    phone: String(inputPhone ?? '').replace(/[\s()-]/g, ''), email: inputEmail, beneficiary_email: email, amount, category, AccountReference: title,
                }),
            });
            if (!response.ok) {
                const details = await response.json().catch(() => ({}));
                throw new Error(Object.values(details.errors ?? {}).flat()[0] || details.error || details.message || 'Please try again.');
            }
            if (invoice) {
                if (!response.headers.get('content-type')?.includes('application/pdf')) throw new Error('Unable to download the invoice.');
                const url = URL.createObjectURL(await response.blob());
                const link = document.createElement('a');
                link.href = url;
                link.download = `EIK-renewal-invoice-${renewalYear}.pdf`;
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            } else {
                const result = await response.json();
                if (String(result.ResponseCode) !== '0' || !result.CheckoutRequestID) {
                    throw new Error(result.error || result.ResponseDescription || 'Unable to initiate payment.');
                }
                setCallback({CheckoutRequestID: result.CheckoutRequestID});
                setOverlay('processing');
            }
        } catch (err) {
            setError(err.message);
            if (overlay === 'processing') setOverlay('');
        } finally {
            setBusy('');
        }
    }

    function stk(e) {
        e.preventDefault();
        request('payment');
    }

    return (
        <div className='mx-2 w-full'>
            {includesRegistration && <p className="mb-3">Your 2026 subscription was not paid, resulting in the lapse of your membership. A fresh registration is required for 2027.</p>}
            <div className='flex gap-6 mb-2'>
                <button className='flex items-center font-semibold' onClick={e=>setPaymentMethod('mpesa')}>
                    {/* <div className={`rounded-full md:w-5 md:h-5 w-7 h-4 ${paymentMethod=='mpesa'?'bg-primary':'border-2'}`}></div> */}
                    <img className='' src="/icons/saf-mpesa.png" alt="" />
                </button>
                {/* <button className='flex items-center font-semibold' onClick={e=>setPaymentMethod('airtel')}>
                    <div className={`rounded-full md:w-5 md:h-5 w-7 h-4 ${paymentMethod=='airtel'?'bg-primary':'border-2'}`}></div>
                    <img className='w-8 mx-2 block' src="/icons/airtel.svg" alt="" />
                    Airtel
                </button>
                <button className='flex items-center font-semibold' onClick={e=>setPaymentMethod('visa')}>
                    <div className={`rounded-full md:w-5 md:h-5 w-7 h-4 ${paymentMethod=='visa'?'bg-primary':'border-2'}`}></div>
                    <img className='w-10 mx-2 block' src="/icons/visa.svg" alt="" />
                    Card
                </button> */}
            </div>
            <p className='my-4 font-bold text-lg'>Pay via M-Pesa Xpress</p>
            <ol className='list-decimal m-4'>
                <li className='mb-2'>Confirm phone & email address. Edit incase you wish to use a different phone number/email adddress. </li>
                <li className='mb-2'>Click {"\'"}Initiate Payment{"\'"}.</li>
                <li className='mb-2'>You will receive a prompt asking you to pay KES {amount} to EIK.</li>
                <li className='mb-2'>Enter M-Pesa PIN to confirm.</li>
            </ol>
            <div className='flex flex-col m-5 gap-5'>
                {
                    paymentMethod!='visa'?
                    <Input required={true} value={inputPhone} setValue={setInputPhone} placeholder={'0712345678'} type={'phone'} name={'Phone number'}/>
                    :
                    <Input required={true} value={inputName} setValue={setInputName} placeholder={'Jane'} type={'text'} name={'First name'}/>
                }
                <Input disabled={true} value={amount} setValue={(_)=>{}} placeholder={amount} type={'number'} name={'Amount'}/>
                <Input required={true} value={inputEmail} setValue={setInputEmail} placeholder={'jane@gmail.com'} type={'email'} name={'Receipt to:'}/>
            </div>
            {error && <p role="alert" className="mt-3 text-warning">{error}</p>}
            <div className='flex flex-wrap mt-4 gap-3'>
                {renewalYear && <button type="button" disabled={Boolean(busy)} onClick={() => request('invoice')}
                    className="font-semibold text-secondary border border-secondary rounded-md px-4 py-2 disabled:opacity-50">
                    {busy === 'invoice' ? 'Downloading…' : 'Download invoice'}
                </button>}
                {
                    paymentMethod=='mpesa'?
                    <button type="button" disabled={Boolean(busy) || amount === 0} onClick={stk} className='font-semibold leading-6 text-white bg-secondary w-fit text-center mr-4 py-2 px-6 rounded-md md:text-lg disabled:opacity-50 hover:scale-105'>{amount === 0 ? 'No payment due' : busy === 'payment' ? 'Sending prompt…' : 'Initiate Payment'}</button>
                    :
                    <FlutterWave title={title} description={description} amount={amount} email={email} phone={phone} name={name} />
                }
            </div>
            <Overlay control={setOverlay} className={`${overlay!=''?'flex items-center justify-center':'hidden'}`} >
                {overlay === 'payment' && <PaymentInfo control={setOverlay} amount={amount} trigger={stk}/>}
                {overlay === 'processing' && <Processing control={setOverlay} callback={callback} phone={phone} email={email} amount={amount} trigger={stk}/>}
            </Overlay>
        </div>
    )
}