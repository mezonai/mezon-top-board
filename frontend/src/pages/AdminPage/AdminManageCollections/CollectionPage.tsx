import { useState } from 'react';
import { Input, Modal, Space, Spin, Table, Popconfirm, Tag, Button } from 'antd';
import { SearchOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons';
import {
    useAdminSearchCollectionsQuery,
    useDeleteCollectionMutation,
    useGetCollectionQuery,
} from '@app/services/api/collection/collection';
import { Collection } from '@app/types/collection.types';
import TableActionButton from '@app/components/TableActionButton/TableActionButton';
import TableImage from '@app/components/TableImage/TableImage';
import { toast } from 'react-toastify';
import { AppStatus } from '@app/enums/AppStatus.enum';
import { CollectionStatus } from '@app/enums/collectionStatus.enum';
import { useAppTranslation } from '@app/hook/useAppTranslation';

const AppRow = ({ app }: { app: Collection['apps'][number] }) => {
    const { name, headline } = useAppTranslation(app);
    return (
        <li className="flex items-center gap-4 py-4">
            <div className="shrink-0 overflow-hidden rounded-xl bg-slate-50">
                <TableImage src={app.featuredImage} alt={name} size={52} />
            </div>
            <div className="min-w-0 flex-1">
                <div className="break-words text-base font-semibold">{name}</div>
                {headline && <div className="truncate text-sm text-slate-500">{headline}</div>}
            </div>
            <Tag color={app.status === AppStatus.PUBLISHED ? 'green' : app.status === AppStatus.REJECTED ? 'red' : 'orange'}>
                {AppStatus[app.status]}
            </Tag>
        </li>
    );
};

const CollectionsPage = () => {
    const [viewId, setViewId] = useState('');
    const { currentData, isFetching, isError } = useGetCollectionQuery(viewId, {
        skip: !viewId,
        refetchOnMountOrArgChange: true,
        refetchOnFocus: true,
    });
    const detail = currentData?.data;
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [search, setSearch] = useState('');
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const { data, isLoading, refetch } = useAdminSearchCollectionsQuery(
        { search, pageNumber: page, pageSize },
        { refetchOnMountOrArgChange: true, refetchOnFocus: true }
    );

    const [deleteCollection] = useDeleteCollectionMutation();

    const handleDelete = async (id: string) => {
        setDeletingId(id);
        try {
            await deleteCollection(id).unwrap();
            toast.success('Collection deleted');
            refetch();
        } catch {
            toast.error('Failed to delete');
        } finally {
            setDeletingId(null);
        }
    };

    const columns = [
        {
            title: 'Image',
            dataIndex: 'featuredImage',
            key: 'featuredImage',
            width: 80,
            render: (text: string) => <TableImage src={text} alt="collection" size={40} />,
        },
        {
            title: 'Title',
            dataIndex: 'title',
            key: 'title',
        },
        {
            title: 'Owner',
            dataIndex: ['owner', 'name'],
            key: 'owner',
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={status === 'PUBLISHED' ? 'green' : 'orange'}>{status}</Tag>
            ),
        },
        {
            title: 'Apps',
            dataIndex: 'appCount',
            key: 'appCount',
            width: 80,
            align: 'center' as const,
        },
        {
            title: 'Actions',
            key: 'actions',
            width: 120,
            render: (_: unknown, record: Collection) => {
                const isDeleting = deletingId === record.id;
                return (
                    <Space size={8}>
                        <Button aria-label="View details" title="View details" icon={<EyeOutlined />} onClick={() => setViewId(record.id)} />
                        <Popconfirm
                            title="Delete this collection?"
                            onConfirm={() => handleDelete(record.id)}
                            okText="Yes"
                            cancelText="No"
                            okButtonProps={{ loading: isDeleting }}
                        >
                            <Button danger aria-label="Delete collection" title="Delete collection" loading={isDeleting} icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </Space>
                );
            },
        },
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-3">
                <h2 className="font-bold text-lg">Manage Collections</h2>
            </div>
            <div className="flex gap-4 mb-3">
                <Input
                    size="large"
                    placeholder="Search by title"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onPressEnter={() => { setPage(1); refetch(); }}
                    prefix={<SearchOutlined className="text-secondary" />}
                    className="rounded-lg"
                />
                <TableActionButton
                    actionType="search"
                    onClick={() => { setPage(1); refetch(); }}
                >
                    Search
                </TableActionButton>
            </div>
            <Modal centered width={720} title={<span className="text-lg font-semibold">Collection Details</span>} open={!!viewId} onCancel={() => setViewId('')} footer={null}>
                {isFetching ? <Spin /> : isError || !detail ? (
                    <p>Collection unavailable.</p>
                ) : (
                    <>
                        <div className="mt-5 flex items-center gap-5">
                            <div className="shrink-0 overflow-hidden rounded-2xl bg-slate-50">
                                <TableImage src={detail.featuredImage || ''} alt={detail.title} size={80} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="min-w-0 break-words text-2xl font-semibold">{detail.title}</span>
                                    <Tag color={detail.status === CollectionStatus.PUBLISHED ? 'green' : 'orange'}>{detail.status}</Tag>
                                </div>
                                <div className="mt-1 text-base text-slate-500">Owner: {detail.owner?.name}</div>
                            </div>
                        </div>
                        {detail.description && <p className="mt-4 break-words text-base">{detail.description}</p>}
                        <div className="mt-6 mb-2 text-base font-semibold">Apps ({detail.apps.length})</div>
                        <ul className="max-h-[45vh] overflow-y-auto rounded-xl border border-solid border-slate-200 px-4 divide-y divide-slate-200">
                            {detail.apps.map(app => <AppRow key={app.id} app={app} />)}
                            {!detail.apps.length && <li className="py-5 text-center text-slate-500">No apps in this collection</li>}
                        </ul>
                    </>
                )}
            </Modal>
            <Table
                dataSource={data?.data || []}
                columns={columns}
                rowKey="id"
                loading={isLoading}
                pagination={{
                    current: page,
                    pageSize,
                    total: data?.totalCount || 0,
                    showSizeChanger: true,
                    onChange: (p, s) => { setPage(p); setPageSize(s); },
                }}
                scroll={{ x: 'max-content' }}
            />

        </div>
    );
};

export default CollectionsPage;